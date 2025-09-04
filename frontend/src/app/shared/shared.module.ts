import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from './components/header/header.component';
import { NavigationComponent } from './components/navigation/navigation.component';
import { StatsCardComponent } from './components/stats-card/stats-card.component';
import { LoadingComponent } from './components/loading/loading.component';
import { ErrorComponent } from './components/error/error.component';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    HeaderComponent,
    NavigationComponent,
    StatsCardComponent,
    LoadingComponent,
    ErrorComponent
  ],
  exports: [
    HeaderComponent,
    NavigationComponent,
    StatsCardComponent,
    LoadingComponent,
    ErrorComponent
  ]
})
export class SharedModule { }
