import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { importProvidersFrom } from '@angular/core';
import { GrpcCoreModule } from '@ngx-grpc/core';
import { GrpcWebClientModule } from '@ngx-grpc/grpc-web-client';
import { provideStore } from '@ngrx/store';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { throwError } from 'rxjs';
import { RestService } from '../_services/rest.service';
import { WorkspaceComponent } from './workspace.component';

describe('WorkspaceComponent', () => {
  let component: WorkspaceComponent;
  let fixture: ComponentFixture<WorkspaceComponent>;

  beforeEach(async () => {
    // jsdom has no ResizeObserver
    global.ResizeObserver = class {
      observe = jest.fn();
      unobserve = jest.fn();
      disconnect = jest.fn();
    };

    await TestBed.configureTestingModule({
      imports: [WorkspaceComponent],
      providers: [provideNoopAnimations(), importProvidersFrom(GrpcCoreModule.forRoot(), GrpcWebClientModule.forRoot({ settings: { host: 'http://localhost:8080' } })), provideStore(), provideHttpClient(withXhr()), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkspaceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('shows a default worksheet when the API is unavailable', () => {
    jest
      .spyOn(TestBed.inject(RestService), 'fetchAllUserSheets')
      .mockReturnValue(throwError(() => new Error('no API')));

    const offline = TestBed.createComponent(WorkspaceComponent);
    offline.detectChanges();

    expect(offline.componentInstance.userWorksheets).toEqual([
      { id: 'Untitled', name: 'Untitled' },
    ]);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
