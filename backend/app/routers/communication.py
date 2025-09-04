from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import json
import hashlib
import os
from pathlib import Path

from app.database import get_db
from app.models import Staff, ChatRoom, Message, FileUpload
from app.schemas import MessageCreate, Message as MessageSchema, ChatRoom as ChatRoomSchema, FileUpload as FileUploadSchema
from app.config import settings

router = APIRouter()

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: dict = {}  # room_id -> [websocket]

    async def connect(self, websocket: WebSocket, room_id: int, staff_id: int):
        await websocket.accept()
        if room_id not in self.active_connections:
            self.active_connections[room_id] = []
        self.active_connections[room_id].append(websocket)
        # Store staff_id in websocket for identification
        websocket.staff_id = staff_id

    def disconnect(self, websocket: WebSocket, room_id: int):
        if room_id in self.active_connections:
            self.active_connections[room_id].remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

    async def broadcast_to_room(self, message: str, room_id: int, exclude_websocket: WebSocket = None):
        if room_id in self.active_connections:
            for connection in self.active_connections[room_id]:
                if connection != exclude_websocket:
                    await connection.send_text(message)

manager = ConnectionManager()

@router.websocket("/ws/chat/{room_id}/{staff_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: int, staff_id: int):
    await manager.connect(websocket, room_id, staff_id)
    try:
        while True:
            data = await websocket.receive_text()
            message_data = json.loads(data)
            
            # Broadcast to room
            await manager.broadcast_to_room(
                json.dumps({
                    "type": "message",
                    "content": message_data["content"],
                    "staff_id": staff_id,  # Changed from sender_id to staff_id to match schema
                    "timestamp": datetime.now().isoformat(),
                    "message_type": message_data["message_type"]
                }),
                room_id
            )
    except WebSocketDisconnect:
        manager.disconnect(websocket, room_id)

@router.post("/chat/rooms", response_model=ChatRoomSchema)
async def create_chat_room(
    room_data: dict,  # Accept JSON data instead of Form
    db: Session = Depends(get_db)
):
    try:
        name = room_data.get("name")
        room_type = room_data.get("room_type")
        participants = room_data.get("participants", [])
        
        if not name or not room_type:
            raise HTTPException(status_code=400, detail="Name and room_type are required")
        
        # Create new chat room in database
        db_room = ChatRoom(
            name=name,
            room_type=room_type,
            participants=participants,
            created_at=datetime.now(),
            last_message=None  # No messages yet
        )
        
        db.add(db_room)
        db.commit()
        db.refresh(db_room)
        
        return db_room
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error creating room: {str(e)}")

@router.get("/chat/rooms/{staff_id}", response_model=List[ChatRoomSchema])
async def get_staff_chat_rooms(staff_id: int, db: Session = Depends(get_db)):
    try:
        # Get rooms where the staff member is a participant
        rooms = db.query(ChatRoom).filter(
            ChatRoom.participants.contains([staff_id])
        ).all()
        
        if not rooms:
            # Create some default rooms if none exist
            default_rooms = [
                ChatRoom(
                    name="General Discussion",
                    room_type="general",
                    participants=[staff_id],
                    created_at=datetime.now()
                ),
                ChatRoom(
                    name="Emergency Alerts",
                    room_type="department",
                    participants=[staff_id],
                    created_at=datetime.now()
                )
            ]
            
            for room in default_rooms:
                db.add(room)
            
            db.commit()
            
            # Refresh to get the new rooms
            for room in default_rooms:
                db.refresh(room)
            
            return default_rooms
        
        return rooms
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching chat rooms: {str(e)}")

@router.get("/chat/rooms/{room_id}/messages", response_model=List[MessageSchema])
async def get_room_messages(room_id: int, db: Session = Depends(get_db)):
    try:
        messages = db.query(Message).filter(Message.chat_room_id == room_id).order_by(Message.created_at).all()
        return messages
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching messages: {str(e)}")

@router.post("/chat/rooms/{room_id}/messages", response_model=MessageSchema)
async def send_message(
    room_id: int,
    message_data: dict,
    db: Session = Depends(get_db)
):
    try:
        content = message_data.get("content")
        message_type = message_data.get("message_type", "text")
        staff_id = message_data.get("staff_id")
        
        if not content or not staff_id:
            raise HTTPException(status_code=400, detail="Content and staff_id are required")
        
        # Get staff member details
        staff = db.query(Staff).filter(Staff.id == staff_id).first()
        if not staff:
            raise HTTPException(status_code=404, detail="Staff member not found")
        
        # Create new message
        db_message = Message(
            content=content,
            message_type=message_type,
            staff_id=staff_id,
            chat_room_id=room_id,
            sender_name=staff.name,
            sender_role=staff.role,
            created_at=datetime.now()
        )
        
        db.add(db_message)
        
        # Update room's last message
        room = db.query(ChatRoom).filter(ChatRoom.id == room_id).first()
        if room:
            room.last_message = content
        
        db.commit()
        db.refresh(db_message)
        
        return db_message
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error sending message: {str(e)}")

@router.post("/chat/upload", response_model=FileUploadSchema)
async def upload_file(
    upload_data: dict,
    db: Session = Depends(get_db)
):
    try:
        filename = upload_data.get("filename")
        file_path = upload_data.get("file_path")
        file_type = upload_data.get("file_type")
        file_size = upload_data.get("file_size")
        case_id = upload_data.get("case_id")
        staff_id = upload_data.get("staff_id")
        
        if not all([filename, file_path, file_type, file_size, staff_id]):
            raise HTTPException(status_code=400, detail="All file details are required")
        
        # Create file upload record
        db_file = FileUpload(
            filename=filename,
            file_path=file_path,
            file_type=file_type,
            file_size=file_size,
            case_id=case_id,
            staff_id=staff_id,
            uploaded_at=datetime.now()
        )
        
        db.add(db_file)
        db.commit()
        db.refresh(db_file)
        
        return db_file
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error uploading file: {str(e)}")
