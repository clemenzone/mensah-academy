import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'dateFormat',
  standalone: true
})
export class DateFormatPipe implements PipeTransform {
  transform(value: string | Date | null, format: string = 'medium'): string {
    if (!value) {
      return '';
    }
    const date = typeof value === 'string' ? new Date(value) : value;
    return date.toLocaleDateString('en-US', this.getOptions(format));
  }

  private getOptions(format: string): Intl.DateTimeFormatOptions {
    switch (format) {
      case 'short':
        return { month: 'short', day: 'numeric', year: 'numeric' };
      case 'long':
        return { month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' };
      case 'medium':
      default:
        return { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' };
    }
  }
}
