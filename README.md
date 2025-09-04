# 🏥 MedAssist - AI-Powered Emergency Triage System

> **A revolutionary healthcare prototype that transforms emergency medicine through AI-driven triage, real-time communication, and intelligent patient management.**

[![Angular](https://img.shields.io/badge/Angular-17-red.svg)](https://angular.io/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104-green.svg)](https://fastapi.tiangolo.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.0-38B2AC.svg)](https://tailwindcss.com/)

## 🚀 **Quick Start**

### Prerequisites
- **Node.js** 18+ and npm
- **Python** 3.8+
- **Git**

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/NIRMALT04/MedAssist-Yantrika.git
cd MedAssist-Yantrika
```

2. **Setup Frontend (Angular)**
```bash
cd frontend
npm install
ng serve --port 4200
```

3. **Setup Backend (FastAPI)**
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

4. **Access the Application**
- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## 🎯 **Key Features**

### 🏥 **Medical Staff Portal**
- Real-time patient queue with triage levels
- Interactive patient management
- Staff status tracking
- Emergency alerts system

### 📊 **Admin Analytics Dashboard**
- Performance metrics and KPIs
- Patient flow analytics
- Staff efficiency reports
- AI-powered insights

### 🤖 **Medical Staff AI Assistant**
- Voice-enabled AI chat
- Patient health analysis
- Document processing
- Explainable AI (XAI) reasoning

### 💬 **Enhanced Communication Hub**
- Multi-room chat system
- File sharing capabilities
- Real-time notifications
- Staff presence tracking

## 🛠️ **Technology Stack**

### **Frontend**
- **Angular 17** - Modern TypeScript framework
- **TailwindCSS** - Utility-first CSS framework
- **Three.js** - 3D graphics and visualization
- **GSAP** - Professional animations
- **RxJS** - Reactive programming

### **Backend**
- **FastAPI** - High-performance Python web framework
- **SQLAlchemy** - Python SQL toolkit and ORM
- **SQLite** - Lightweight database
- **WebSockets** - Real-time communication
- **Pydantic** - Data validation

### **AI/ML**
- **OpenAI GPT-4** - Advanced language model
- **Speech Recognition API** - Voice input processing
- **Text-to-Speech API** - Voice output synthesis
- **Custom XAI Service** - Explainable AI reasoning

## 📁 **Project Structure**

```
MedAssist-Yantrika/
├── frontend/                 # Angular application
│   ├── src/app/
│   │   ├── components/      # Reusable components
│   │   ├── services/        # Business logic services
│   │   └── shared/          # Shared utilities
│   └── package.json
├── backend/                  # FastAPI application
│   ├── app/
│   │   ├── routers/         # API endpoints
│   │   ├── models/          # Database models
│   │   ├── services/        # AI and business services
│   │   └── schemas/         # Pydantic schemas
│   └── requirements.txt
└── README.md
```

## 🎮 **Demo Scenarios**

### **Emergency Triage Flow**
1. Patient arrives → **Medical Staff Portal**
2. AI analyzes symptoms → **Medical Staff AI**
3. Real-time communication → **Communication Hub**
4. Performance tracking → **Admin Dashboard**

### **Voice AI Interaction**
- "Analyze patient John Doe's vitals"
- "What's the triage level for chest pain?"
- "Generate health report for patient ID 123"

## 🔧 **API Endpoints**

### **Core APIs**
- `GET /api/v1/patients` - Get all patients
- `POST /api/v1/patients` - Create new patient
- `GET /api/v1/analytics/summary` - Get analytics data
- `POST /api/v1/ai/analyze-health` - AI health analysis

### **WebSocket Endpoints**
- `WS /api/v1/ws/chat/{room_id}` - Real-time chat
- `WS /api/v1/ws/patients` - Patient updates
- `WS /api/v1/ws/alerts` - Emergency alerts

## 🎨 **UI/UX Highlights**

- **Responsive Design** - Mobile-first approach
- **Smooth Animations** - GSAP-powered transitions
- **Professional Theme** - Medical-grade interface
- **Accessibility** - WCAG compliant design

## 🚧 **Development Status**

> **⚠️ This is a PROTOTYPE** - Currently in development and testing phase

### **Completed Features**
- ✅ Core patient management system
- ✅ AI-powered triage analysis
- ✅ Real-time communication hub
- ✅ Analytics dashboard
- ✅ Voice AI integration

### **In Progress**
- 🔄 Advanced AI models
- 🔄 Mobile responsiveness
- 🔄 Performance optimization

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 **Team**

- **Nirmal** - Full-Stack Developer & AI Engineer
- **Yantrika** - Healthcare Innovation Team

## 📞 **Contact**

- **GitHub**: [@NIRMALT04](https://github.com/NIRMALT04)
- **Repository**: [MedAssist-Yantrika](https://github.com/NIRMALT04/MedAssist-Yantrika)

---

## 🌟 **Why MedAssist?**

**MedAssist** represents the future of emergency medicine - where AI meets healthcare to create smarter, faster, and more efficient patient care. Our prototype demonstrates how technology can transform critical healthcare workflows while maintaining the human touch that's essential in medical practice.

**Built with ❤️ for healthcare professionals and patients worldwide.**

---

*"Transforming Emergency Medicine, One AI Decision at a Time"* 🏥✨
