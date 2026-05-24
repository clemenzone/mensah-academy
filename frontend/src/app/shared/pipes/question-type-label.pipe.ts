import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'questionTypeLabel',
  standalone: true
})
export class QuestionTypeLabelPipe implements PipeTransform {
  transform(value: string | null): string {
    if (!value) return '';
    switch (value) {
      case 'MULTIPLE_CHOICE':
        return 'Multiple Choice';
      case 'TRUE_FALSE':
        return 'True/False';
      case 'SHORT_ANSWER':
        return 'Short Answer';
      default:
        return value;
    }
  }
}
