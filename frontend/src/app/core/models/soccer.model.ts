export interface SoccerProgram {
  id: number;
  programName: string;
  description: string;
  schedule: string;
  minAge: number;
  maxAge: number;
  price: number;
  accommodationDetails: string;
  mealPlanDetails: string;
  residential: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SoccerEnrollment {
  id: number;
  programId: number;
  programName: string;
  childName: string;
  childDateOfBirth: string;
  emergencyContact: string;
  enrolledAt: string;
}

export interface ChildEnrollmentForm {
  childName: string;
  childDateOfBirth: string;
  emergencyContact: string;
}

export interface SoccerEnrollmentRequest {
  programId: number;
  children: ChildEnrollmentForm[];
}
