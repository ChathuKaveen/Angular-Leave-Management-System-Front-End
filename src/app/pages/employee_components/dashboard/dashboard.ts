import { AsyncPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { LeaveService } from '../../../shared/Leave-Services/leave-service';

@Component({
  selector: 'app-dashboard',
  imports: [AsyncPipe, DatePipe, TitleCasePipe, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  leaves$: Observable<any>;

  constructor(private leaveService: LeaveService) {
    this.leaves$ = this.leaveService.getLeaves();
  }

  getRemaining(leaves: any[], type: string, total: number): number {
    const used = leaves
      .filter(
        (l) =>
          l.status !== 'REJECTED' &&
          l.status !== 'CANCELLED' &&
          l.leaveType?.toLowerCase().includes(type.toLowerCase())
      )
      .reduce((sum, l) => sum + (l.days || 0), 0);
    return Math.max(0, total - used);
  }

  getPendingCount(leaves: any[]): number {
    return leaves.filter((l) => l.status === 'PENDING').length;
  }

  getRecentLeaves(leaves: any[]): any[] {
    return [...leaves].sort((a, b) => (b.id ?? 0) - (a.id ?? 0)).slice(0, 4);
  }

  isSingleDay(item: any): boolean {
    if (!item.to_date) return true;
    return item.from_date?.slice(0, 10) === item.to_date?.slice(0, 10);
  }

  getActivityText(status: string): string {
    if (status === 'APPROVED') return 'Leave approved';
    if (status === 'REJECTED') return 'Leave rejected';
    return 'Leave request submitted';
  }
}
