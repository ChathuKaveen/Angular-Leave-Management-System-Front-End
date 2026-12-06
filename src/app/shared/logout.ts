import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class Logout {
  constructor(private router: Router, private http: HttpClient) {}

  logout() {
    localStorage.removeItem('loginToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('adminRole');
    this.router.navigateByUrl('/login');
  }

  tokenValidity() {
    const token = localStorage.getItem('loginToken');
    if (token) {
      this.http.post('http://localhost:8080/auth/validate', token).subscribe({
        next: (res) => {
          if (!res) {
            this.logout();
          }
        },
        error: () => {
          this.logout();
        },
      });
    }
  }
}
