export type UserRole = 'MANAGER' | 'STAFF' | 'COORDINATOR' | 'ADMIN';

export type FlightStatus = 'ARRIVED' | 'IN_TURNAROUND' | 'BOARDING' | 'DEPARTED' | 'DELAYED';

export type TurnaroundRiskStatus = 'ON_TRACK' | 'AT_RISK' | 'DELAYED' | 'COMPLETED';

export type TaskStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'DELAYED' | 'BLOCKED';

export type TaskType = 
  | 'DISEMBARK'
  | 'BAGGAGE_UNLOAD'
  | 'CABIN_CLEANING'
  | 'CATERING'
  | 'REFUELING'
  | 'TECH_INSPECT'
  | 'BAGGAGE_LOAD'
  | 'BOARDING'
  | 'DOCUMENTATION'
  | 'PUSHBACK';

export type DelayReasonCategory = 
  | 'Baggage Handling'
  | 'Passenger Boarding'
  | 'Cabin Cleaning'
  | 'Catering Service'
  | 'Refueling Issue'
  | 'Technical Maintenance'
  | 'Ground Staff Shortage'
  | 'Ground Equipment Malfunction'
  | 'Documentation & Flight Clearance'
  | 'Adverse Weather'
  | 'Air Traffic Control / Gate Congestion'
  | 'Other';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  team_id?: string;
  avatar_url?: string;
}

export interface Airline {
  id: string;
  name: string;
  code: string; // e.g., 'AI', '6E', 'SG', 'UK'
  color: string; // primary brand color
}

export interface Aircraft {
  id: string;
  registration: string; // e.g., 'VT-EXN'
  aircraft_type: string; // e.g., 'Airbus A320neo', 'Boeing 777-300ER'
  airline_id: string;
  passenger_capacity: number;
}

export interface Gate {
  id: string;
  gate_number: string; // e.g., 'A12'
  terminal: string; // e.g., 'T3'
  status: 'OCCUPIED' | 'VACANT' | 'MAINTENANCE';
}

export interface Flight {
  id: string;
  flight_number: string; // e.g., 'AI-452'
  airline_id: string;
  aircraft_id: string;
  gate_id: string;
  origin: string; // e.g., 'BOM (Mumbai)'
  destination: string; // e.g., 'DEL (Delhi)'
  arrival_time: string; // ISO string
  scheduled_departure: string; // ISO string
  estimated_departure: string; // ISO string
  actual_departure?: string;
  status: FlightStatus;
  turnaround_id: string;
}

export interface TurnaroundTask {
  id: string;
  turnaround_id: string;
  task_type: TaskType;
  task_name: string;
  category: 'Baggage' | 'Cabin' | 'Catering' | 'Fuel' | 'Technical' | 'Passenger' | 'Operations';
  team_id: string;
  team_name: string;
  assigned_staff_name: string;
  sequence_order: number;
  expected_duration_minutes: number;
  start_time?: string;
  end_time?: string;
  actual_duration_minutes: number;
  status: TaskStatus;
  delay_minutes: number;
  delay_reason?: DelayReasonCategory;
  remarks?: string;
  prerequisite_task_ids?: string[];
}

export interface Turnaround {
  id: string;
  flight_id: string;
  target_duration_minutes: number;
  start_time: string; // ISO string
  end_time?: string;
  actual_duration_minutes: number;
  status: TurnaroundRiskStatus;
  tasks: TurnaroundTask[];
}

export interface GroundTeam {
  id: string;
  team_name: string;
  category: string;
  staff_count: number;
  active_tasks_count: number;
  completed_tasks_today: number;
  delayed_tasks_today: number;
  status: 'AVAILABLE' | 'BUSY' | 'OFF_DUTY';
  shift: 'MORNING' | 'AFTERNOON' | 'NIGHT';
}

export interface DelayRecord {
  id: string;
  flight_id: string;
  flight_number: string;
  task_id: string;
  task_name: string;
  delay_minutes: number;
  reason: DelayReasonCategory;
  remarks: string;
  reported_by_name: string;
  created_at: string;
  team_id: string;
  team_name: string;
}

export interface OperationalNotification {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';
  read: boolean;
  flight_id?: string;
  created_at: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor_role: string;
  action: 'TASK_STARTED' | 'TASK_COMPLETED' | 'DELAY_LOGGED' | 'FLIGHT_CREATED' | 'GATE_REASSIGNED' | 'SLA_ESCALATION' | 'DISRUPTION_SIM';
  flight_number: string;
  details: string;
}

export interface AirportConditions {
  weather: 'CLEAR' | 'RAIN' | 'FOG' | 'CROSSWIND';
  temperature_c: number;
  wind_kt: number;
  visibility_km: number;
  atc_status: 'NORMAL' | 'SLOT_RESTRICTED' | 'GROUND_DELAY';
}

export interface SystemKPIs {
  todays_flights_count: number;
  active_turnarounds_count: number;
  completed_turnarounds_count: number;
  delayed_flights_count: number;
  on_time_departure_pct: number;
  average_turnaround_time_mins: number;
  average_delay_mins: number;
  operations_efficiency_pct: number;
}
