import { provideStore } from '@ngrx/store';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorksheetComponent } from './worksheet.component';

describe('WorksheetComponent', () => {
  let component: WorksheetComponent;
  let fixture: ComponentFixture<WorksheetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorksheetComponent],
      providers: [provideStore()],
    }).compileComponents();

    fixture = TestBed.createComponent(WorksheetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
