import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface QuantityDTO {
  Value: number;
  Unit: string;
  MeasurementType: string;
}

export interface ConversionRequest {
  quantityDTO: QuantityDTO;
  targetUnit: string;
}

export interface OperationRequest {
  thisQuantityDTO: QuantityDTO;
  thatQuantityDTO: QuantityDTO;
}

export interface CompareRequest {
  thisQuantityDTO: QuantityDTO;
  thatQuantityDTO: QuantityDTO;
}

@Injectable({
  providedIn: 'root'
})
export class QuantityMeasurementService {
  private apiBaseUrl = environment.apiUrl;

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    const token = this.authService.getAuthToken();
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }

  convert(payload: ConversionRequest): Observable<any> {
    const headers = this.getHeaders();
    return this.http.post(`${this.apiBaseUrl}/api/quantitymeasurement/convert`, payload, { headers });
  }

  add(payload: OperationRequest): Observable<any> {
    const headers = this.getHeaders();
    return this.http.post(`${this.apiBaseUrl}/api/quantitymeasurement/add`, payload, { headers });
  }

  subtract(payload: OperationRequest): Observable<any> {
    const headers = this.getHeaders();
    return this.http.post(`${this.apiBaseUrl}/api/quantitymeasurement/subtract`, payload, { headers });
  }

  divide(payload: OperationRequest): Observable<any> {
    const headers = this.getHeaders();
    return this.http.post(`${this.apiBaseUrl}/api/quantitymeasurement/divide`, payload, { headers });
  }

  compare(payload: CompareRequest): Observable<any> {
    const headers = this.getHeaders();
    return this.http.post(`${this.apiBaseUrl}/api/quantitymeasurement/compare`, payload, { headers });
  }

  getHistory(): Observable<any> {
    const headers = this.getHeaders();
    return this.http.get(`${this.apiBaseUrl}/api/quantitymeasurement/history`, { headers });
  }
}
