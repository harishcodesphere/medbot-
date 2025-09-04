import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThreeDBackgroundComponent } from './components/3d-background/3d-background.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ThreeDBackgroundComponent],
  template: `
    <app-3d-background></app-3d-background>
    <main class="min-h-screen relative z-10">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: []
})
export class AppComponent {
  title = 'MedAssist';
}
