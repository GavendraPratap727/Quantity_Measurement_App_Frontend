import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';
import { QuantityMeasurementService } from '../../services/quantity-measurement.service';

interface UnitOptions {
  [key: string]: { value: string; label: string }[];
}

interface HistoryItem {
  id?: string;
  operation: string;
  firstValue: number;
  firstUnit: string;
  secondValue?: number;
  secondUnit?: string;
  result: number;
  measurementType: string;
  timestamp?: string;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  activeTab = 'add';
  isLoading = false;
  history: HistoryItem[] = [];

  // Unit options
  unitOptions: UnitOptions = {
    length: [
      { value: 'meter', label: 'Meter (m)' },
      { value: 'centimeter', label: 'Centimeter (cm)' },
      { value: 'kilometer', label: 'Kilometer (km)' },
      { value: 'inch', label: 'Inch (in)' },
      { value: 'foot', label: 'Foot (ft)' },
      { value: 'yard', label: 'Yard (yd)' },
      { value: 'mile', label: 'Mile (mi)' }
    ],
    weight: [
      { value: 'kilogram', label: 'Kilogram (kg)' },
      { value: 'gram', label: 'Gram (g)' },
      { value: 'milligram', label: 'Milligram (mg)' },
      { value: 'pound', label: 'Pound (lb)' },
      { value: 'ounce', label: 'Ounce (oz)' }
    ],
    temperature: [
      { value: 'celsius', label: 'Celsius (°C)' },
      { value: 'fahrenheit', label: 'Fahrenheit (°F)' },
      { value: 'kelvin', label: 'Kelvin (K)' }
    ],
    volume: [
      { value: 'liter', label: 'Liter (L)' },
      { value: 'milliliter', label: 'Milliliter (mL)' },
      { value: 'gallon', label: 'Gallon (gal)' },
      { value: 'cup', label: 'Cup' },
      { value: 'tablespoon', label: 'Tablespoon (tbsp)' },
      { value: 'teaspoon', label: 'Teaspoon (tsp)' }
    ]
  };

  // Forms
  addForm!: FormGroup;
  subtractForm!: FormGroup;
  divideForm!: FormGroup;
  compareForm!: FormGroup;
  convertForm!: FormGroup;

  // Results
  addResult = '';
  subtractResult = '';
  divideResult = '';
  compareResult = '';
  convertLengthResult = '';
  convertWeightResult = '';
  convertTemperatureResult = '';
  convertVolumeResult = '';

  constructor(
    private authService: AuthService,
    private qmService: QuantityMeasurementService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.initializeForms();
  }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadHistory();
  }

  initializeForms(): void {
    const lengthUnits = this.unitOptions['length'];

    this.addForm = this.fb.group({
      type: ['length'],
      value1: ['', [Validators.required]],
      unit1: [lengthUnits[0].value],
      value2: ['', [Validators.required]],
      unit2: [lengthUnits[0].value],
      resultUnit: [lengthUnits[0].value]
    });

    this.subtractForm = this.fb.group({
      type: ['length'],
      value1: ['', [Validators.required]],
      unit1: [lengthUnits[0].value],
      value2: ['', [Validators.required]],
      unit2: [lengthUnits[0].value],
      resultUnit: [lengthUnits[0].value]
    });

    this.divideForm = this.fb.group({
      type: ['length'],
      value1: ['', [Validators.required]],
      unit1: [lengthUnits[0].value],
      value2: ['', [Validators.required, Validators.min(0.0001)]],
      unit2: [lengthUnits[0].value],
      resultUnit: [lengthUnits[0].value]
    });

    this.compareForm = this.fb.group({
      type: ['length'],
      value1: ['', [Validators.required]],
      unit1: [lengthUnits[0].value],
      value2: ['', [Validators.required]],
      unit2: [lengthUnits[0].value]
    });

    this.convertForm = this.fb.group({
      lengthValue: [''],
      lengthFromUnit: ['meter'],
      lengthToUnit: ['foot'],
      weightValue: [''],
      weightFromUnit: ['kilogram'],
      weightToUnit: ['pound'],
      temperatureValue: [''],
      temperatureFromUnit: ['celsius'],
      temperatureToUnit: ['fahrenheit'],
      volumeValue: [''],
      volumeFromUnit: ['liter'],
      volumeToUnit: ['gallon']
    });
  }

  updateUnitOptions(form: FormGroup, typeFieldName: string): void {
    const type = form.get(typeFieldName)?.value || 'length';
    const units = this.unitOptions[type] || this.unitOptions['length'];
    const firstUnit = units[0].value;

    form.patchValue({
      unit1: firstUnit,
      unit2: firstUnit,
      resultUnit: firstUnit
    });
  }

  switchTab(tabName: string): void {
    if (tabName === 'history' && this.currentUser?.isGuest) {
      alert('Please log in to access conversion history');
      return;
    }
    this.activeTab = tabName;
    if (tabName === 'history') {
      this.loadHistory();
    }
  }

  calculateAdd(): void {
    if (this.addForm.invalid) return;

    const { value1, value2, unit1, unit2, resultUnit, type } = this.addForm.value;
    this.isLoading = true;

    const payload = {
      thisQuantityDTO: {
        Value: parseFloat(value1),
        Unit: this.getBackendUnit(unit1, type),
        MeasurementType: type
      },
      thatQuantityDTO: {
        Value: parseFloat(value2),
        Unit: this.getBackendUnit(unit2, type),
        MeasurementType: type
      }
    };

    this.qmService.add(payload).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        const result = response.value || response;
        this.addResult = `${value1} ${this.getUnitName(unit1)} + ${value2} ${this.getUnitName(unit2)} = ${parseFloat(result).toFixed(4)} ${this.getUnitName(resultUnit)}`;
      },
      error: (error) => {
        this.isLoading = false;
        console.log('Full error object:', error);
        console.log('Error status:', error.status);
        console.log('Error message:', error.message);
        console.log('Error error:', error.error);
        
        // Try to get the most specific error message available
        let errorMessage = 'Unknown error occurred';
        if (error.error?.error) {
          errorMessage = error.error.error;
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.message) {
          errorMessage = error.message;
        } else if (typeof error === 'string') {
          errorMessage = error;
        }
        
        this.addResult = 'Error: ' + errorMessage;
      }
    });
  }

  calculateSubtract(): void {
    if (this.subtractForm.invalid) return;

    const { value1, value2, unit1, unit2, resultUnit, type } = this.subtractForm.value;
    this.isLoading = true;

    const payload = {
      thisQuantityDTO: {
        Value: parseFloat(value1),
        Unit: this.getBackendUnit(unit1, type),
        MeasurementType: type
      },
      thatQuantityDTO: {
        Value: parseFloat(value2),
        Unit: this.getBackendUnit(unit2, type),
        MeasurementType: type
      }
    };

    this.qmService.subtract(payload).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        const result = response.value || response;
        this.subtractResult = `${value1} ${this.getUnitName(unit1)} - ${value2} ${this.getUnitName(unit2)} = ${parseFloat(result).toFixed(4)} ${this.getUnitName(resultUnit)}`;
      },
      error: (error) => {
        this.isLoading = false;
        console.log('Subtract error:', error);
        
        let errorMessage = 'Unknown error occurred';
        if (error.error?.error) {
          errorMessage = error.error.error;
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.message) {
          errorMessage = error.message;
        } else if (typeof error === 'string') {
          errorMessage = error;
        }
        
        this.subtractResult = 'Error: ' + errorMessage;
      }
    });
  }

  calculateDivide(): void {
    if (this.divideForm.invalid) return;

    const { value1, value2, unit1, unit2, type } = this.divideForm.value;

    if (parseFloat(value2) === 0) {
      this.divideResult = 'Cannot divide by zero';
      return;
    }

    this.isLoading = true;

    const payload = {
      thisQuantityDTO: {
        Value: parseFloat(value1),
        Unit: this.getBackendUnit(unit1, type),
        MeasurementType: type
      },
      thatQuantityDTO: {
        Value: parseFloat(value2),
        Unit: this.getBackendUnit(unit2, type),
        MeasurementType: type
      }
    };

    this.qmService.divide(payload).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        const result = response.value || response;
        this.divideResult = `${value1} ${this.getUnitName(unit1)} / ${value2} ${this.getUnitName(unit2)} = ${parseFloat(result).toFixed(4)}`;
      },
      error: (error) => {
        this.isLoading = false;
        console.log('Divide error:', error);
        
        let errorMessage = 'Unknown error occurred';
        if (error.error?.error) {
          errorMessage = error.error.error;
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.message) {
          errorMessage = error.message;
        } else if (typeof error === 'string') {
          errorMessage = error;
        }
        
        this.divideResult = 'Error: ' + errorMessage;
      }
    });
  }

  calculateCompare(): void {
    if (this.compareForm.invalid) return;

    const { value1, value2, unit1, unit2, type } = this.compareForm.value;
    this.isLoading = true;

    const payload = {
      thisQuantityDTO: {
        Value: parseFloat(value1),
        Unit: this.getBackendUnit(unit1, type),
        MeasurementType: type
      },
      thatQuantityDTO: {
        Value: parseFloat(value2),
        Unit: this.getBackendUnit(unit2, type),
        MeasurementType: type
      }
    };

    this.qmService.compare(payload).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        console.log('API Response:', response);
        console.log('Response type:', typeof response);
        const result = response.result || response;
        console.log('API Response:', response);
        console.log('Raw response.result:', response.result);
        console.log('Result value:', result);
        console.log('Result type:', typeof result);
        console.log('Result is 0?', result === 0);
        console.log('Result is 1?', result === 1);
        console.log('Result is truthy?', Boolean(result));
        let resultText = '';
        if (result === 1) {
          resultText = `${value1} ${this.getFullUnitName(unit1)} is equal to ${value2} ${this.getFullUnitName(unit2)}`;
          console.log(`DEBUG: result=${result} (=1), showing "equal to"`);
        } else {
          resultText = `${value1} ${this.getFullUnitName(unit1)} is not equal to ${value2} ${this.getFullUnitName(unit2)}`;
          console.log(`DEBUG: result=${result} (=0), showing "not equal to"`);
        }
        console.log('Result text:', resultText);
        this.compareResult = resultText;
      },
      error: (error) => {
        this.isLoading = false;
        console.log('Compare error:', error);
        
        let errorMessage = 'Unknown error occurred';
        if (error.error?.error) {
          errorMessage = error.error.error;
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.message) {
          errorMessage = error.message;
        } else if (typeof error === 'string') {
          errorMessage = error;
        }
        
        this.compareResult = 'Error: ' + errorMessage;
      }
    });
  }

  convertLength(): void {
    const value = this.convertForm.get('lengthValue')?.value;
    const fromUnit = this.convertForm.get('lengthFromUnit')?.value;
    const toUnit = this.convertForm.get('lengthToUnit')?.value;

    if (!value) {
      this.convertLengthResult = 'Please enter a valid number';
      return;
    }

    this.isLoading = true;

    const payload = {
      quantityDTO: {
        Value: parseFloat(value),
        Unit: this.getBackendUnit(fromUnit, 'length'),
        MeasurementType: 'length'
      },
      targetUnit: this.getBackendUnit(toUnit, 'length')
    };

    this.qmService.convert(payload).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        const result = response.value || response;
        this.convertLengthResult = `${value} ${this.getUnitName(fromUnit)} = ${parseFloat(result).toFixed(4)} ${this.getUnitName(toUnit)}`;
      },
      error: (error) => {
        this.isLoading = false;
        console.log('Convert length error:', error);
        
        let errorMessage = 'Unknown error occurred';
        if (error.error?.error) {
          errorMessage = error.error.error;
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.message) {
          errorMessage = error.message;
        } else if (typeof error === 'string') {
          errorMessage = error;
        }
        
        this.convertLengthResult = 'Error: ' + errorMessage;
      }
    });
  }

  convertWeight(): void {
    const value = this.convertForm.get('weightValue')?.value;
    const fromUnit = this.convertForm.get('weightFromUnit')?.value;
    const toUnit = this.convertForm.get('weightToUnit')?.value;

    if (!value) {
      this.convertWeightResult = 'Please enter a valid number';
      return;
    }

    this.isLoading = true;

    const payload = {
      quantityDTO: {
        Value: parseFloat(value),
        Unit: this.getBackendUnit(fromUnit, 'weight'),
        MeasurementType: 'weight'
      },
      targetUnit: this.getBackendUnit(toUnit, 'weight')
    };

    this.qmService.convert(payload).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        const result = response.value || response;
        this.convertWeightResult = `${value} ${this.getUnitName(fromUnit)} = ${parseFloat(result).toFixed(4)} ${this.getUnitName(toUnit)}`;
      },
      error: (error) => {
        this.isLoading = false;
        console.log('Convert weight error:', error);
        
        let errorMessage = 'Unknown error occurred';
        if (error.error?.error) {
          errorMessage = error.error.error;
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.message) {
          errorMessage = error.message;
        } else if (typeof error === 'string') {
          errorMessage = error;
        }
        
        this.convertWeightResult = 'Error: ' + errorMessage;
      }
    });
  }

  convertTemperature(): void {
    const value = this.convertForm.get('temperatureValue')?.value;
    const fromUnit = this.convertForm.get('temperatureFromUnit')?.value;
    const toUnit = this.convertForm.get('temperatureToUnit')?.value;

    if (!value) {
      this.convertTemperatureResult = 'Please enter a valid number';
      return;
    }

    this.isLoading = true;

    const payload = {
      quantityDTO: {
        Value: parseFloat(value),
        Unit: this.getBackendUnit(fromUnit, 'temperature'),
        MeasurementType: 'temperature'
      },
      targetUnit: this.getBackendUnit(toUnit, 'temperature')
    };

    this.qmService.convert(payload).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        const result = response.value || response;
        this.convertTemperatureResult = `${value} ${this.getUnitName(fromUnit)} = ${parseFloat(result).toFixed(4)} ${this.getUnitName(toUnit)}`;
      },
      error: (error) => {
        this.isLoading = false;
        console.log('Convert temperature error:', error);
        
        let errorMessage = 'Unknown error occurred';
        if (error.error?.error) {
          errorMessage = error.error.error;
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.message) {
          errorMessage = error.message;
        } else if (typeof error === 'string') {
          errorMessage = error;
        }
        
        this.convertTemperatureResult = 'Error: ' + errorMessage;
      }
    });
  }

  convertVolume(): void {
    const value = this.convertForm.get('volumeValue')?.value;
    const fromUnit = this.convertForm.get('volumeFromUnit')?.value;
    const toUnit = this.convertForm.get('volumeToUnit')?.value;

    if (!value) {
      this.convertVolumeResult = 'Please enter a valid number';
      return;
    }

    this.isLoading = true;

    const payload = {
      quantityDTO: {
        Value: parseFloat(value),
        Unit: this.getBackendUnit(fromUnit, 'volume'),
        MeasurementType: 'volume'
      },
      targetUnit: this.getBackendUnit(toUnit, 'volume')
    };

    this.qmService.convert(payload).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        const result = response.value || response;
        this.convertVolumeResult = `${value} ${this.getUnitName(fromUnit)} = ${parseFloat(result).toFixed(4)} ${this.getUnitName(toUnit)}`;
      },
      error: (error) => {
        this.isLoading = false;
        console.log('Convert volume error:', error);
        
        let errorMessage = 'Unknown error occurred';
        if (error.error?.error) {
          errorMessage = error.error.error;
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.message) {
          errorMessage = error.message;
        } else if (typeof error === 'string') {
          errorMessage = error;
        }
        
        this.convertVolumeResult = 'Error: ' + errorMessage;
      }
    });
  }

  loadHistory(): void {
    if (this.currentUser?.isGuest) {
      return;
    }

    this.qmService.getHistory().subscribe({
      next: (data: any) => {
        this.history = data || [];
      },
      error: (error) => {
        console.error('Error loading history:', error);
        this.history = [];
      }
    });
  }

  logout(): void {
    if (confirm('Are you sure you want to logout?')) {
      this.authService.logout();
    }
  }

  private getBackendUnit(frontendUnit: string, type: string): string {
    const unitMap: { [key: string]: { [key: string]: string } } = {
      length: {
        meter: 'METER',
        centimeter: 'CENTIMETER',
        kilometer: 'KILOMETER',
        inch: 'INCH',
        foot: 'FOOT',
        yard: 'YARD',
        mile: 'MILE'
      },
      weight: {
        kilogram: 'KILOGRAM',
        gram: 'GRAM',
        milligram: 'MILLIGRAM',
        pound: 'POUND',
        ounce: 'OUNCE'
      },
      temperature: {
        celsius: 'CELSIUS',
        fahrenheit: 'FAHRENHEIT',
        kelvin: 'KELVIN'
      },
      volume: {
        liter: 'LITER',
        milliliter: 'MILLILITER',
        gallon: 'GALLON',
        cup: 'CUP',
        tablespoon: 'TABLESPOON',
        teaspoon: 'TEASPOON'
      }
    };

    return unitMap[type]?.[frontendUnit] || frontendUnit.toUpperCase();
  }

  private getUnitName(unit: string): string {
    const nameMap: { [key: string]: string } = {
      meter: 'm',
      centimeter: 'cm',
      kilometer: 'km',
      inch: 'in',
      foot: 'ft',
      yard: 'yd',
      mile: 'mi',
      kilogram: 'kg',
      gram: 'g',
      milligram: 'mg',
      pound: 'lb',
      ounce: 'oz',
      celsius: '°C',
      fahrenheit: '°F',
      kelvin: 'K',
      liter: 'L',
      milliliter: 'mL',
      gallon: 'gal',
      cup: 'cup',
      tablespoon: 'tbsp',
      teaspoon: 'tsp'
    };

    return nameMap[unit] || unit;
  }

  private getFullUnitName(unit: string): string {
    const fullNameMap: { [key: string]: string } = {
      meter: 'meters',
      centimeter: 'centimeters',
      kilometer: 'kilometers',
      inch: 'inches',
      foot: 'feet',
      yard: 'yards',
      mile: 'miles',
      kilogram: 'kilograms',
      gram: 'grams',
      milligram: 'milligrams',
      pound: 'pounds',
      ounce: 'ounces',
      celsius: 'degrees Celsius',
      fahrenheit: 'degrees Fahrenheit',
      kelvin: 'Kelvin',
      liter: 'liters',
      milliliter: 'milliliters',
      gallon: 'gallons',
      cup: 'cups',
      tablespoon: 'tablespoons',
      teaspoon: 'teaspoons'
    };

    return fullNameMap[unit] || unit;
  }
}
