import { Component, OnInit } from '@angular/core';
import { BehaviorSubject, Observable, switchMap } from 'rxjs';
import { LeaveService } from '../../../shared/Leave-Services/leave-service';
import { AsyncPipe, DatePipe, JsonPipe } from '@angular/common';
interface CalDay {
  date: Date;
  otherMonth: boolean;
  today: boolean;
  hasLeave: boolean;
}
@Component({
  selector: 'app-my-leave-calendar',
  imports: [DatePipe ,JsonPipe , AsyncPipe ],
  templateUrl: './my-leave-calendar.html',
  styleUrl: './my-leave-calendar.css',
})

export class MyLeaveCalendar  implements OnInit{
  constructor(private leaveService:LeaveService){}
  private leaveRefresh$ = new BehaviorSubject<void>(undefined);
  leaveDates = new Set<string>();

  days: CalDay[] = [];
  private key(d:Date):string{
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }

  getLeavesForCurrentDate(leaves: any[]): any[] {
    const currentKey = this.key(this.current);
    return leaves.filter((l: any) => {
      const from = l.from_date?.slice(0, 10);
      const to = (l.to_date ?? l.from_date)?.slice(0, 10);
      return currentKey >= from && currentKey <= to;
    });
  }

  private makeDay(date: Date, otherMonth: boolean, todayKey: string): CalDay {
    const k = this.key(date);
    return { date, otherMonth, today: k === todayKey, hasLeave: this.leaveDates.has(k) };
  }
  
  leaves$:Observable<any> = this.leaveRefresh$.pipe(switchMap(()=>this.leaveService.getLeaves()))

  current = new Date();
  dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  ngOnInit(){
    this.getLeaves()
    this.loadLeaves()
    this.buildCalendar()
  }

  getLeaves(){
    this.leaveRefresh$.next();
  }

  buildCalendar(){
    const y = this.current.getFullYear();
    const m = this.current.getMonth();
    const firstWeekDay = new Date(y , m , 1).getDay();
    const daysInMonth = new Date(y , m+1 , 0).getDate();
    const todayKey = this.key(new Date)
    const cells: CalDay[] = [];
     // 1. grey days from the previous month
    for (let i = firstWeekDay; i > 0; i--) {
      cells.push(this.makeDay(new Date(y, m, 1 - i), true, todayKey));
    }
    // 2. this month
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(this.makeDay(new Date(y, m, d), false, todayKey));
    }
    // 3. grey days from the next month, to fill the last row
    let nextDay = 1;
    while (cells.length % 7 !== 0) {
      cells.push(this.makeDay(new Date(y, m + 1, nextDay++), true, todayKey));
    }

    this.days = cells;
    

  }

  loadLeaves() {
    this.leaveService.getLeaves().subscribe((leaves: any) => {
      for (const l of leaves) {
        const start = new Date(l.from_date.slice(0, 10) + 'T00:00');
        const end   = new Date((l.to_date ?? l.from_date).slice(0, 10) + 'T00:00');
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          this.leaveDates.add(this.key(d));
        }
      }
      this.buildCalendar(); // redraw with the leave highlights
    });
  }

  prev() {
    this.current = new Date(this.current.getFullYear(), this.current.getMonth() - 1, 1);
    this.buildCalendar();
  }

  next() {
    this.current = new Date(this.current.getFullYear(), this.current.getMonth() + 1, 1);
    this.buildCalendar();
  }




}
