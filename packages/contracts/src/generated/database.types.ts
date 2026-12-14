export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      attendance_corrections: {
        Row: {
          attendance_id: string;
          corrected_at: string;
          corrected_by: string | null;
          field: string;
          id: number;
          new_value: string | null;
          old_value: string | null;
          organisation_id: string;
          reason: string;
        };
        ComputedFields: never;
        Insert: {
          attendance_id: string;
          corrected_at?: string;
          corrected_by?: string | null;
          field: string;
          id?: never;
          new_value?: string | null;
          old_value?: string | null;
          organisation_id: string;
          reason: string;
        };
        Update: {
          attendance_id?: string;
          corrected_at?: string;
          corrected_by?: string | null;
          field?: string;
          id?: never;
          new_value?: string | null;
          old_value?: string | null;
          organisation_id?: string;
          reason?: string;
        };
        Relationships: [
          {
            foreignKeyName: "attendance_corrections_organisation_id_attendance_id_fkey";
            columns: ["organisation_id", "attendance_id"];
            isOneToOne: false;
            referencedRelation: "shift_attendance";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      attendance_exceptions: {
        Row: {
          assignment_id: string | null;
          employee_id: string | null;
          id: string;
          kind: Database["public"]["Enums"]["attendance_exception_kind"];
          organisation_id: string;
          override_approved_at: string | null;
          override_approved_by: string | null;
          reason: string;
          recorded_at: string;
          recorded_by: string | null;
          resolution: string | null;
          resolved_at: string | null;
          resolved_by: string | null;
          shift_id: string;
          status: Database["public"]["Enums"]["exception_status"];
        };
        ComputedFields: never;
        Insert: {
          assignment_id?: string | null;
          employee_id?: string | null;
          id?: string;
          kind: Database["public"]["Enums"]["attendance_exception_kind"];
          organisation_id: string;
          override_approved_at?: string | null;
          override_approved_by?: string | null;
          reason: string;
          recorded_at?: string;
          recorded_by?: string | null;
          resolution?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          shift_id: string;
          status?: Database["public"]["Enums"]["exception_status"];
        };
        Update: {
          assignment_id?: string | null;
          employee_id?: string | null;
          id?: string;
          kind?: Database["public"]["Enums"]["attendance_exception_kind"];
          organisation_id?: string;
          override_approved_at?: string | null;
          override_approved_by?: string | null;
          reason?: string;
          recorded_at?: string;
          recorded_by?: string | null;
          resolution?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          shift_id?: string;
          status?: Database["public"]["Enums"]["exception_status"];
        };
        Relationships: [
          {
            foreignKeyName: "attendance_exceptions_organisation_id_assignment_id_fkey";
            columns: ["organisation_id", "assignment_id"];
            isOneToOne: false;
            referencedRelation: "shift_assignments";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "attendance_exceptions_organisation_id_employee_id_fkey";
            columns: ["organisation_id", "employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "attendance_exceptions_organisation_id_shift_id_fkey";
            columns: ["organisation_id", "shift_id"];
            isOneToOne: false;
            referencedRelation: "shifts";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      audit_logs: {
        Row: {
          action: string;
          actor_user_id: string | null;
          changes: Json | null;
          created_at: string;
          entity_id: string | null;
          entity_type: string;
          id: number;
          organisation_id: string;
          reason: string | null;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_user_id?: string | null;
          changes?: Json | null;
          created_at?: string;
          entity_id?: string | null;
          entity_type: string;
          id?: never;
          organisation_id: string;
          reason?: string | null;
        };
        Update: {
          action?: string;
          actor_user_id?: string | null;
          changes?: Json | null;
          created_at?: string;
          entity_id?: string | null;
          entity_type?: string;
          id?: never;
          organisation_id?: string;
          reason?: string | null;
        };
        Relationships: [];
      };
      checklist_responses: {
        Row: {
          employee_id: string | null;
          explanation: string | null;
          id: string;
          item_id: string;
          observation: string | null;
          organisation_id: string;
          responded_at: string;
          responded_by: string | null;
          status: Database["public"]["Enums"]["checklist_status"];
        };
        ComputedFields: never;
        Insert: {
          employee_id?: string | null;
          explanation?: string | null;
          id?: string;
          item_id: string;
          observation?: string | null;
          organisation_id: string;
          responded_at?: string;
          responded_by?: string | null;
          status: Database["public"]["Enums"]["checklist_status"];
        };
        Update: {
          employee_id?: string | null;
          explanation?: string | null;
          id?: string;
          item_id?: string;
          observation?: string | null;
          organisation_id?: string;
          responded_at?: string;
          responded_by?: string | null;
          status?: Database["public"]["Enums"]["checklist_status"];
        };
        Relationships: [
          {
            foreignKeyName: "checklist_responses_organisation_id_employee_id_fkey";
            columns: ["organisation_id", "employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "checklist_responses_organisation_id_item_id_fkey";
            columns: ["organisation_id", "item_id"];
            isOneToOne: false;
            referencedRelation: "shift_checklist_items";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      checklist_template_items: {
        Row: {
          created_at: string;
          guidance: string | null;
          id: string;
          label: string;
          organisation_id: string;
          position: number;
          required_credential: Database["public"]["Enums"]["certification_kind"] | null;
          requires_explanation: boolean;
          template_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          guidance?: string | null;
          id?: string;
          label: string;
          organisation_id: string;
          position?: number;
          required_credential?: Database["public"]["Enums"]["certification_kind"] | null;
          requires_explanation?: boolean;
          template_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          guidance?: string | null;
          id?: string;
          label?: string;
          organisation_id?: string;
          position?: number;
          required_credential?: Database["public"]["Enums"]["certification_kind"] | null;
          requires_explanation?: boolean;
          template_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "checklist_template_items_organisation_id_template_id_fkey";
            columns: ["organisation_id", "template_id"];
            isOneToOne: false;
            referencedRelation: "checklist_templates";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      checklist_templates: {
        Row: {
          active: boolean;
          created_at: string;
          created_by: string | null;
          description: string | null;
          id: string;
          name: string;
          organisation_id: string;
          participant_id: string | null;
          support_type_id: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          name: string;
          organisation_id: string;
          participant_id?: string | null;
          support_type_id?: string | null;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          name?: string;
          organisation_id?: string;
          participant_id?: string | null;
          support_type_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "checklist_templates_organisation_id_fkey";
            columns: ["organisation_id"];
            isOneToOne: false;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "checklist_templates_organisation_id_participant_id_fkey";
            columns: ["organisation_id", "participant_id"];
            isOneToOne: false;
            referencedRelation: "participants";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "checklist_templates_organisation_id_support_type_id_fkey";
            columns: ["organisation_id", "support_type_id"];
            isOneToOne: false;
            referencedRelation: "support_types";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      document_access_events: {
        Row: {
          action: string;
          actor_user_id: string;
          created_at: string;
          document_id: string;
          employee_id: string;
          id: number;
          organisation_id: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_user_id: string;
          created_at?: string;
          document_id: string;
          employee_id: string;
          id?: never;
          organisation_id: string;
        };
        Update: {
          action?: string;
          actor_user_id?: string;
          created_at?: string;
          document_id?: string;
          employee_id?: string;
          id?: never;
          organisation_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "document_access_events_organisation_id_fkey";
            columns: ["organisation_id"];
            isOneToOne: false;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
        ];
      };
      document_categories: {
        Row: {
          active: boolean;
          blocks_rostering: boolean;
          certification_kind: Database["public"]["Enums"]["certification_kind"] | null;
          created_at: string;
          description: string | null;
          employee_can_upload: boolean;
          employee_can_view: boolean;
          expiry_rule: Database["public"]["Enums"]["document_expiry_rule"];
          id: string;
          name: string;
          organisation_id: string;
          reminder_days: number;
          required: boolean;
          requires_review: boolean;
          restricted: boolean;
          sort_order: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          blocks_rostering?: boolean;
          certification_kind?: Database["public"]["Enums"]["certification_kind"] | null;
          created_at?: string;
          description?: string | null;
          employee_can_upload?: boolean;
          employee_can_view?: boolean;
          expiry_rule?: Database["public"]["Enums"]["document_expiry_rule"];
          id?: string;
          name: string;
          organisation_id: string;
          reminder_days?: number;
          required?: boolean;
          requires_review?: boolean;
          restricted?: boolean;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          blocks_rostering?: boolean;
          certification_kind?: Database["public"]["Enums"]["certification_kind"] | null;
          created_at?: string;
          description?: string | null;
          employee_can_upload?: boolean;
          employee_can_view?: boolean;
          expiry_rule?: Database["public"]["Enums"]["document_expiry_rule"];
          id?: string;
          name?: string;
          organisation_id?: string;
          reminder_days?: number;
          required?: boolean;
          requires_review?: boolean;
          restricted?: boolean;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "document_categories_organisation_id_fkey";
            columns: ["organisation_id"];
            isOneToOne: false;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
        ];
      };
      document_reminders: {
        Row: {
          document_id: string;
          kind: string;
          organisation_id: string;
          sent_at: string;
        };
        ComputedFields: never;
        Insert: {
          document_id: string;
          kind: string;
          organisation_id: string;
          sent_at?: string;
        };
        Update: {
          document_id?: string;
          kind?: string;
          organisation_id?: string;
          sent_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "document_reminders_organisation_id_document_id_fkey";
            columns: ["organisation_id", "document_id"];
            isOneToOne: false;
            referencedRelation: "employee_documents";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      employee_availability: {
        Row: {
          created_at: string;
          day_of_week: number;
          effective_from: string | null;
          effective_to: string | null;
          employee_id: string;
          end_time: string;
          id: string;
          organisation_id: string;
          start_time: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          day_of_week: number;
          effective_from?: string | null;
          effective_to?: string | null;
          employee_id: string;
          end_time: string;
          id?: string;
          organisation_id: string;
          start_time: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          day_of_week?: number;
          effective_from?: string | null;
          effective_to?: string | null;
          employee_id?: string;
          end_time?: string;
          id?: string;
          organisation_id?: string;
          start_time?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "employee_availability_organisation_id_employee_id_fkey";
            columns: ["organisation_id", "employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      employee_certifications: {
        Row: {
          created_at: string;
          document_path: string | null;
          employee_id: string;
          expires_on: string | null;
          id: string;
          issued_on: string | null;
          issuer: string | null;
          kind: Database["public"]["Enums"]["certification_kind"];
          name: string;
          organisation_id: string;
          reference_number: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          document_path?: string | null;
          employee_id: string;
          expires_on?: string | null;
          id?: string;
          issued_on?: string | null;
          issuer?: string | null;
          kind: Database["public"]["Enums"]["certification_kind"];
          name: string;
          organisation_id: string;
          reference_number?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          document_path?: string | null;
          employee_id?: string;
          expires_on?: string | null;
          id?: string;
          issued_on?: string | null;
          issuer?: string | null;
          kind?: Database["public"]["Enums"]["certification_kind"];
          name?: string;
          organisation_id?: string;
          reference_number?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "employee_certifications_organisation_id_employee_id_fkey";
            columns: ["organisation_id", "employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      employee_document_events: {
        Row: {
          action: string;
          actor_user_id: string | null;
          created_at: string;
          document_id: string;
          id: string;
          organisation_id: string;
          reason: string | null;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_user_id?: string | null;
          created_at?: string;
          document_id: string;
          id?: string;
          organisation_id: string;
          reason?: string | null;
        };
        Update: {
          action?: string;
          actor_user_id?: string | null;
          created_at?: string;
          document_id?: string;
          id?: string;
          organisation_id?: string;
          reason?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "employee_document_events_organisation_id_document_id_fkey";
            columns: ["organisation_id", "document_id"];
            isOneToOne: false;
            referencedRelation: "employee_documents";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      employee_documents: {
        Row: {
          category_id: string;
          certification_id: string | null;
          created_at: string;
          employee_id: string;
          expires_on: string | null;
          file_name: string;
          id: string;
          issued_on: string | null;
          mime_type: string;
          notes: string | null;
          organisation_id: string;
          qualification_id: string | null;
          reference_number: string | null;
          replacement_reason: string | null;
          replacement_requested_at: string | null;
          replacement_requested_by: string | null;
          replaces_id: string | null;
          review_reason: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          size_bytes: number;
          source_batch_id: string | null;
          source_path: string | null;
          status: Database["public"]["Enums"]["document_status"];
          storage_path: string;
          submitted_at: string | null;
          superseded_at: string | null;
          superseded_by_id: string | null;
          updated_at: string;
          uploaded_at: string;
          uploaded_by: string | null;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          category_id: string;
          certification_id?: string | null;
          created_at?: string;
          employee_id: string;
          expires_on?: string | null;
          file_name: string;
          id?: string;
          issued_on?: string | null;
          mime_type: string;
          notes?: string | null;
          organisation_id: string;
          qualification_id?: string | null;
          reference_number?: string | null;
          replacement_reason?: string | null;
          replacement_requested_at?: string | null;
          replacement_requested_by?: string | null;
          replaces_id?: string | null;
          review_reason?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          size_bytes: number;
          source_batch_id?: string | null;
          source_path?: string | null;
          status?: Database["public"]["Enums"]["document_status"];
          storage_path: string;
          submitted_at?: string | null;
          superseded_at?: string | null;
          superseded_by_id?: string | null;
          updated_at?: string;
          uploaded_at?: string;
          uploaded_by?: string | null;
          version?: number;
        };
        Update: {
          category_id?: string;
          certification_id?: string | null;
          created_at?: string;
          employee_id?: string;
          expires_on?: string | null;
          file_name?: string;
          id?: string;
          issued_on?: string | null;
          mime_type?: string;
          notes?: string | null;
          organisation_id?: string;
          qualification_id?: string | null;
          reference_number?: string | null;
          replacement_reason?: string | null;
          replacement_requested_at?: string | null;
          replacement_requested_by?: string | null;
          replaces_id?: string | null;
          review_reason?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          size_bytes?: number;
          source_batch_id?: string | null;
          source_path?: string | null;
          status?: Database["public"]["Enums"]["document_status"];
          storage_path?: string;
          submitted_at?: string | null;
          superseded_at?: string | null;
          superseded_by_id?: string | null;
          updated_at?: string;
          uploaded_at?: string;
          uploaded_by?: string | null;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "employee_documents_certification_id_fkey";
            columns: ["certification_id"];
            isOneToOne: false;
            referencedRelation: "employee_certifications";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employee_documents_organisation_id_category_id_fkey";
            columns: ["organisation_id", "category_id"];
            isOneToOne: false;
            referencedRelation: "document_categories";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "employee_documents_organisation_id_employee_id_fkey";
            columns: ["organisation_id", "employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "employee_documents_organisation_id_replaces_id_fkey";
            columns: ["organisation_id", "replaces_id"];
            isOneToOne: false;
            referencedRelation: "employee_documents";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "employee_documents_organisation_id_superseded_by_id_fkey";
            columns: ["organisation_id", "superseded_by_id"];
            isOneToOne: false;
            referencedRelation: "employee_documents";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "employee_documents_qualification_id_fkey";
            columns: ["qualification_id"];
            isOneToOne: false;
            referencedRelation: "employee_qualifications";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employee_documents_source_batch_fkey";
            columns: ["organisation_id", "source_batch_id"];
            isOneToOne: false;
            referencedRelation: "migration_batches";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      employee_locations: {
        Row: {
          created_at: string;
          employee_id: string;
          location_id: string;
          organisation_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          employee_id: string;
          location_id: string;
          organisation_id: string;
        };
        Update: {
          created_at?: string;
          employee_id?: string;
          location_id?: string;
          organisation_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "employee_locations_organisation_id_employee_id_fkey";
            columns: ["organisation_id", "employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "employee_locations_organisation_id_location_id_fkey";
            columns: ["organisation_id", "location_id"];
            isOneToOne: false;
            referencedRelation: "service_locations";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      employee_qualifications: {
        Row: {
          completed_on: string | null;
          created_at: string;
          document_path: string | null;
          employee_id: string;
          id: string;
          institution: string | null;
          name: string;
          organisation_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          completed_on?: string | null;
          created_at?: string;
          document_path?: string | null;
          employee_id: string;
          id?: string;
          institution?: string | null;
          name: string;
          organisation_id: string;
          updated_at?: string;
        };
        Update: {
          completed_on?: string | null;
          created_at?: string;
          document_path?: string | null;
          employee_id?: string;
          id?: string;
          institution?: string | null;
          name?: string;
          organisation_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "employee_qualifications_organisation_id_employee_id_fkey";
            columns: ["organisation_id", "employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      employee_unavailability: {
        Row: {
          created_at: string;
          employee_id: string;
          ends_at: string;
          id: string;
          kind: Database["public"]["Enums"]["unavailability_kind"];
          organisation_id: string;
          reason: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          starts_at: string;
          status: Database["public"]["Enums"]["approval_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          employee_id: string;
          ends_at: string;
          id?: string;
          kind?: Database["public"]["Enums"]["unavailability_kind"];
          organisation_id: string;
          reason?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          starts_at: string;
          status?: Database["public"]["Enums"]["approval_status"];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          employee_id?: string;
          ends_at?: string;
          id?: string;
          kind?: Database["public"]["Enums"]["unavailability_kind"];
          organisation_id?: string;
          reason?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          starts_at?: string;
          status?: Database["public"]["Enums"]["approval_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "employee_unavailability_organisation_id_employee_id_fkey";
            columns: ["organisation_id", "employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      employees: {
        Row: {
          address_line1: string | null;
          address_line2: string | null;
          commencement_date: string | null;
          created_at: string;
          created_by: string | null;
          deactivated_at: string | null;
          email: string | null;
          employment_type: Database["public"]["Enums"]["employment_type"];
          experience_summary: string | null;
          first_name: string;
          id: string;
          last_name: string;
          ndis_screening_expiry: string | null;
          ndis_screening_number: string | null;
          ndis_screening_status: Database["public"]["Enums"]["check_status"];
          organisation_id: string;
          phone: string | null;
          position: string | null;
          postcode: string | null;
          preferred_locations: string[];
          preferred_weekly_hours: number | null;
          purge_after: string | null;
          purged_at: string | null;
          removed_at: string | null;
          removed_by: string | null;
          skills: string[];
          source_batch_id: string | null;
          source_reference: string | null;
          state: string | null;
          status: Database["public"]["Enums"]["employee_status"];
          suburb: string | null;
          updated_at: string;
          user_id: string | null;
          wwcc_expiry: string | null;
          wwcc_number: string | null;
          wwcc_status: Database["public"]["Enums"]["check_status"];
        };
        ComputedFields: never;
        Insert: {
          address_line1?: string | null;
          address_line2?: string | null;
          commencement_date?: string | null;
          created_at?: string;
          created_by?: string | null;
          deactivated_at?: string | null;
          email?: string | null;
          employment_type?: Database["public"]["Enums"]["employment_type"];
          experience_summary?: string | null;
          first_name: string;
          id?: string;
          last_name: string;
          ndis_screening_expiry?: string | null;
          ndis_screening_number?: string | null;
          ndis_screening_status?: Database["public"]["Enums"]["check_status"];
          organisation_id: string;
          phone?: string | null;
          position?: string | null;
          postcode?: string | null;
          preferred_locations?: string[];
          preferred_weekly_hours?: number | null;
          purge_after?: string | null;
          purged_at?: string | null;
          removed_at?: string | null;
          removed_by?: string | null;
          skills?: string[];
          source_batch_id?: string | null;
          source_reference?: string | null;
          state?: string | null;
          status?: Database["public"]["Enums"]["employee_status"];
          suburb?: string | null;
          updated_at?: string;
          user_id?: string | null;
          wwcc_expiry?: string | null;
          wwcc_number?: string | null;
          wwcc_status?: Database["public"]["Enums"]["check_status"];
        };
        Update: {
          address_line1?: string | null;
          address_line2?: string | null;
          commencement_date?: string | null;
          created_at?: string;
          created_by?: string | null;
          deactivated_at?: string | null;
          email?: string | null;
          employment_type?: Database["public"]["Enums"]["employment_type"];
          experience_summary?: string | null;
          first_name?: string;
          id?: string;
          last_name?: string;
          ndis_screening_expiry?: string | null;
          ndis_screening_number?: string | null;
          ndis_screening_status?: Database["public"]["Enums"]["check_status"];
          organisation_id?: string;
          phone?: string | null;
          position?: string | null;
          postcode?: string | null;
          preferred_locations?: string[];
          preferred_weekly_hours?: number | null;
          purge_after?: string | null;
          purged_at?: string | null;
          removed_at?: string | null;
          removed_by?: string | null;
          skills?: string[];
          source_batch_id?: string | null;
          source_reference?: string | null;
          state?: string | null;
          status?: Database["public"]["Enums"]["employee_status"];
          suburb?: string | null;
          updated_at?: string;
          user_id?: string | null;
          wwcc_expiry?: string | null;
          wwcc_number?: string | null;
          wwcc_status?: Database["public"]["Enums"]["check_status"];
        };
        Relationships: [
          {
            foreignKeyName: "employees_organisation_id_fkey";
            columns: ["organisation_id"];
            isOneToOne: false;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "employees_source_batch_fkey";
            columns: ["organisation_id", "source_batch_id"];
            isOneToOne: false;
            referencedRelation: "migration_batches";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      house_assignments: {
        Row: {
          assignment_type: Database["public"]["Enums"]["house_assignment_type"];
          created_at: string;
          created_by: string | null;
          employee_id: string;
          end_reason: string | null;
          ended_by: string | null;
          ends_on: string | null;
          id: string;
          location_id: string;
          notes: string | null;
          organisation_id: string;
          starts_on: string;
          team_role: Database["public"]["Enums"]["house_team_role"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          assignment_type: Database["public"]["Enums"]["house_assignment_type"];
          created_at?: string;
          created_by?: string | null;
          employee_id: string;
          end_reason?: string | null;
          ended_by?: string | null;
          ends_on?: string | null;
          id?: string;
          location_id: string;
          notes?: string | null;
          organisation_id: string;
          starts_on: string;
          team_role?: Database["public"]["Enums"]["house_team_role"];
          updated_at?: string;
        };
        Update: {
          assignment_type?: Database["public"]["Enums"]["house_assignment_type"];
          created_at?: string;
          created_by?: string | null;
          employee_id?: string;
          end_reason?: string | null;
          ended_by?: string | null;
          ends_on?: string | null;
          id?: string;
          location_id?: string;
          notes?: string | null;
          organisation_id?: string;
          starts_on?: string;
          team_role?: Database["public"]["Enums"]["house_team_role"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "house_assignments_organisation_id_employee_id_fkey";
            columns: ["organisation_id", "employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "house_assignments_organisation_id_location_id_fkey";
            columns: ["organisation_id", "location_id"];
            isOneToOne: false;
            referencedRelation: "service_locations";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      house_staffing_requirements: {
        Row: {
          active: boolean;
          created_at: string;
          created_by: string | null;
          days: number[];
          effective_from: string | null;
          effective_to: string | null;
          end_time: string;
          id: string;
          label: string;
          location_id: string;
          notes: string | null;
          organisation_id: string;
          start_time: string;
          updated_at: string;
          workers_required: number;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          created_at?: string;
          created_by?: string | null;
          days: number[];
          effective_from?: string | null;
          effective_to?: string | null;
          end_time: string;
          id?: string;
          label: string;
          location_id: string;
          notes?: string | null;
          organisation_id: string;
          start_time: string;
          updated_at?: string;
          workers_required: number;
        };
        Update: {
          active?: boolean;
          created_at?: string;
          created_by?: string | null;
          days?: number[];
          effective_from?: string | null;
          effective_to?: string | null;
          end_time?: string;
          id?: string;
          label?: string;
          location_id?: string;
          notes?: string | null;
          organisation_id?: string;
          start_time?: string;
          updated_at?: string;
          workers_required?: number;
        };
        Relationships: [
          {
            foreignKeyName: "house_staffing_requirements_organisation_id_location_id_fkey";
            columns: ["organisation_id", "location_id"];
            isOneToOne: false;
            referencedRelation: "service_locations";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      invitations: {
        Row: {
          accepted_at: string | null;
          accepted_by: string | null;
          created_at: string;
          email: string;
          employee_id: string | null;
          expires_at: string;
          id: string;
          invited_by: string | null;
          organisation_id: string;
          revoked_at: string | null;
          role: Database["public"]["Enums"]["org_role"];
          role_id: string;
          scope_all: boolean;
          scope_location_ids: string[];
          token_hash: string;
        };
        ComputedFields: never;
        Insert: {
          accepted_at?: string | null;
          accepted_by?: string | null;
          created_at?: string;
          email: string;
          employee_id?: string | null;
          expires_at?: string;
          id?: string;
          invited_by?: string | null;
          organisation_id: string;
          revoked_at?: string | null;
          role: Database["public"]["Enums"]["org_role"];
          role_id: string;
          scope_all?: boolean;
          scope_location_ids?: string[];
          token_hash: string;
        };
        Update: {
          accepted_at?: string | null;
          accepted_by?: string | null;
          created_at?: string;
          email?: string;
          employee_id?: string | null;
          expires_at?: string;
          id?: string;
          invited_by?: string | null;
          organisation_id?: string;
          revoked_at?: string | null;
          role?: Database["public"]["Enums"]["org_role"];
          role_id?: string;
          scope_all?: boolean;
          scope_location_ids?: string[];
          token_hash?: string;
        };
        Relationships: [
          {
            foreignKeyName: "invitations_organisation_id_employee_id_fkey";
            columns: ["organisation_id", "employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "invitations_organisation_id_fkey";
            columns: ["organisation_id"];
            isOneToOne: false;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "invitations_role_fk";
            columns: ["organisation_id", "role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      membership_locations: {
        Row: {
          created_at: string;
          location_id: string;
          membership_id: string;
          organisation_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          location_id: string;
          membership_id: string;
          organisation_id: string;
        };
        Update: {
          created_at?: string;
          location_id?: string;
          membership_id?: string;
          organisation_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "membership_locations_organisation_id_location_id_fkey";
            columns: ["organisation_id", "location_id"];
            isOneToOne: false;
            referencedRelation: "service_locations";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "membership_locations_organisation_id_membership_id_fkey";
            columns: ["organisation_id", "membership_id"];
            isOneToOne: false;
            referencedRelation: "organisation_memberships";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      migration_batches: {
        Row: {
          approved_at: string | null;
          approved_by: string | null;
          created_at: string;
          created_by: string | null;
          duplicate_count: number;
          entity: Database["public"]["Enums"]["migration_entity"];
          failed_count: number;
          header: NonNullable<Json>;
          id: string;
          imported_at: string | null;
          imported_count: number;
          invalid_count: number;
          kept_count: number;
          mapping: NonNullable<Json>;
          options: NonNullable<Json>;
          organisation_id: string;
          purged_at: string | null;
          reconciliation: Json | null;
          retain_until: string | null;
          rollback_reason: string | null;
          rolled_back_at: string | null;
          rolled_back_by: string | null;
          rolled_back_count: number;
          row_count: number;
          skipped_count: number;
          source_file_name: string;
          source_fingerprint: string | null;
          source_kind: string;
          source_sheet: string | null;
          status: Database["public"]["Enums"]["migration_batch_status"];
          updated_at: string;
          valid_count: number;
          validated_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          approved_at?: string | null;
          approved_by?: string | null;
          created_at?: string;
          created_by?: string | null;
          duplicate_count?: number;
          entity: Database["public"]["Enums"]["migration_entity"];
          failed_count?: number;
          header: NonNullable<Json>;
          id?: string;
          imported_at?: string | null;
          imported_count?: number;
          invalid_count?: number;
          kept_count?: number;
          mapping?: NonNullable<Json>;
          options?: NonNullable<Json>;
          organisation_id: string;
          purged_at?: string | null;
          reconciliation?: Json | null;
          retain_until?: string | null;
          rollback_reason?: string | null;
          rolled_back_at?: string | null;
          rolled_back_by?: string | null;
          rolled_back_count?: number;
          row_count?: number;
          skipped_count?: number;
          source_file_name: string;
          source_fingerprint?: string | null;
          source_kind: string;
          source_sheet?: string | null;
          status?: Database["public"]["Enums"]["migration_batch_status"];
          updated_at?: string;
          valid_count?: number;
          validated_at?: string | null;
        };
        Update: {
          approved_at?: string | null;
          approved_by?: string | null;
          created_at?: string;
          created_by?: string | null;
          duplicate_count?: number;
          entity?: Database["public"]["Enums"]["migration_entity"];
          failed_count?: number;
          header?: NonNullable<Json>;
          id?: string;
          imported_at?: string | null;
          imported_count?: number;
          invalid_count?: number;
          kept_count?: number;
          mapping?: NonNullable<Json>;
          options?: NonNullable<Json>;
          organisation_id?: string;
          purged_at?: string | null;
          reconciliation?: Json | null;
          retain_until?: string | null;
          rollback_reason?: string | null;
          rolled_back_at?: string | null;
          rolled_back_by?: string | null;
          rolled_back_count?: number;
          row_count?: number;
          skipped_count?: number;
          source_file_name?: string;
          source_fingerprint?: string | null;
          source_kind?: string;
          source_sheet?: string | null;
          status?: Database["public"]["Enums"]["migration_batch_status"];
          updated_at?: string;
          valid_count?: number;
          validated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "migration_batches_organisation_id_fkey";
            columns: ["organisation_id"];
            isOneToOne: false;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
        ];
      };
      migration_rows: {
        Row: {
          batch_id: string;
          created_record_id: string | null;
          created_record_updated_at: string | null;
          decision: string;
          duplicate_kind: string | null;
          duplicate_reason: string | null;
          duplicate_record_id: string | null;
          duplicate_row: number | null;
          errors: NonNullable<Json>;
          mapped: Json | null;
          note: string | null;
          organisation_id: string;
          raw: Json | null;
          row_number: number;
          status: Database["public"]["Enums"]["migration_row_status"];
          warnings: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          batch_id: string;
          created_record_id?: string | null;
          created_record_updated_at?: string | null;
          decision?: string;
          duplicate_kind?: string | null;
          duplicate_reason?: string | null;
          duplicate_record_id?: string | null;
          duplicate_row?: number | null;
          errors?: NonNullable<Json>;
          mapped?: Json | null;
          note?: string | null;
          organisation_id: string;
          raw?: Json | null;
          row_number: number;
          status?: Database["public"]["Enums"]["migration_row_status"];
          warnings?: NonNullable<Json>;
        };
        Update: {
          batch_id?: string;
          created_record_id?: string | null;
          created_record_updated_at?: string | null;
          decision?: string;
          duplicate_kind?: string | null;
          duplicate_reason?: string | null;
          duplicate_record_id?: string | null;
          duplicate_row?: number | null;
          errors?: NonNullable<Json>;
          mapped?: Json | null;
          note?: string | null;
          organisation_id?: string;
          raw?: Json | null;
          row_number?: number;
          status?: Database["public"]["Enums"]["migration_row_status"];
          warnings?: NonNullable<Json>;
        };
        Relationships: [
          {
            foreignKeyName: "migration_rows_organisation_id_batch_id_fkey";
            columns: ["organisation_id", "batch_id"];
            isOneToOne: false;
            referencedRelation: "migration_batches";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      migration_templates: {
        Row: {
          created_at: string;
          created_by: string | null;
          entity: Database["public"]["Enums"]["migration_entity"];
          id: string;
          mapping: NonNullable<Json>;
          name: string;
          organisation_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          entity: Database["public"]["Enums"]["migration_entity"];
          id?: string;
          mapping: NonNullable<Json>;
          name: string;
          organisation_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          entity?: Database["public"]["Enums"]["migration_entity"];
          id?: string;
          mapping?: NonNullable<Json>;
          name?: string;
          organisation_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "migration_templates_organisation_id_fkey";
            columns: ["organisation_id"];
            isOneToOne: false;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          body: string | null;
          channel: Database["public"]["Enums"]["notification_channel"];
          created_at: string;
          delivered_at: string | null;
          entity_id: string | null;
          entity_type: string | null;
          id: string;
          organisation_id: string;
          read_at: string | null;
          recipient_user_id: string;
          title: string;
          type: Database["public"]["Enums"]["notification_type"];
        };
        ComputedFields: never;
        Insert: {
          body?: string | null;
          channel?: Database["public"]["Enums"]["notification_channel"];
          created_at?: string;
          delivered_at?: string | null;
          entity_id?: string | null;
          entity_type?: string | null;
          id?: string;
          organisation_id: string;
          read_at?: string | null;
          recipient_user_id: string;
          title: string;
          type: Database["public"]["Enums"]["notification_type"];
        };
        Update: {
          body?: string | null;
          channel?: Database["public"]["Enums"]["notification_channel"];
          created_at?: string;
          delivered_at?: string | null;
          entity_id?: string | null;
          entity_type?: string | null;
          id?: string;
          organisation_id?: string;
          read_at?: string | null;
          recipient_user_id?: string;
          title?: string;
          type?: Database["public"]["Enums"]["notification_type"];
        };
        Relationships: [
          {
            foreignKeyName: "notifications_organisation_id_fkey";
            columns: ["organisation_id"];
            isOneToOne: false;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
        ];
      };
      organisation_memberships: {
        Row: {
          created_at: string;
          id: string;
          invited_by: string | null;
          organisation_id: string;
          role: Database["public"]["Enums"]["org_role"];
          role_id: string;
          scope_all: boolean;
          status: Database["public"]["Enums"]["membership_status"];
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          invited_by?: string | null;
          organisation_id: string;
          role: Database["public"]["Enums"]["org_role"];
          role_id: string;
          scope_all?: boolean;
          status?: Database["public"]["Enums"]["membership_status"];
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          invited_by?: string | null;
          organisation_id?: string;
          role?: Database["public"]["Enums"]["org_role"];
          role_id?: string;
          scope_all?: boolean;
          status?: Database["public"]["Enums"]["membership_status"];
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "organisation_memberships_organisation_id_fkey";
            columns: ["organisation_id"];
            isOneToOne: false;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "organisation_memberships_role_fk";
            columns: ["organisation_id", "role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      organisation_security: {
        Row: {
          organisation_id: string;
          passkey_everyone_from: string | null;
          passkey_privileged_from: string | null;
          updated_at: string;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          organisation_id: string;
          passkey_everyone_from?: string | null;
          passkey_privileged_from?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          organisation_id?: string;
          passkey_everyone_from?: string | null;
          passkey_privileged_from?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "organisation_security_organisation_id_fkey";
            columns: ["organisation_id"];
            isOneToOne: true;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
        ];
      };
      organisations: {
        Row: {
          abn: string;
          address_line1: string;
          address_line2: string | null;
          ai_note_assistant_enabled: boolean;
          archived_at: string | null;
          attendance_location_enabled: boolean;
          business_email: string;
          created_at: string;
          created_by: string | null;
          id: string;
          legal_name: string;
          logo_path: string | null;
          notes_require_approval: boolean;
          phone: string;
          plan: string;
          plan_limits: NonNullable<Json>;
          postcode: string;
          primary_admin_id: string | null;
          require_note_before_clock_out: boolean;
          settings: NonNullable<Json>;
          state: string;
          suburb: string;
          timezone: string;
          trading_name: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          abn: string;
          address_line1: string;
          address_line2?: string | null;
          ai_note_assistant_enabled?: boolean;
          archived_at?: string | null;
          attendance_location_enabled?: boolean;
          business_email: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          legal_name: string;
          logo_path?: string | null;
          notes_require_approval?: boolean;
          phone: string;
          plan?: string;
          plan_limits?: NonNullable<Json>;
          postcode: string;
          primary_admin_id?: string | null;
          require_note_before_clock_out?: boolean;
          settings?: NonNullable<Json>;
          state: string;
          suburb: string;
          timezone?: string;
          trading_name?: string | null;
          updated_at?: string;
        };
        Update: {
          abn?: string;
          address_line1?: string;
          address_line2?: string | null;
          ai_note_assistant_enabled?: boolean;
          archived_at?: string | null;
          attendance_location_enabled?: boolean;
          business_email?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          legal_name?: string;
          logo_path?: string | null;
          notes_require_approval?: boolean;
          phone?: string;
          plan?: string;
          plan_limits?: NonNullable<Json>;
          postcode?: string;
          primary_admin_id?: string | null;
          require_note_before_clock_out?: boolean;
          settings?: NonNullable<Json>;
          state?: string;
          suburb?: string;
          timezone?: string;
          trading_name?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      participant_alerts: {
        Row: {
          active: boolean;
          body: string | null;
          created_at: string;
          created_by: string | null;
          id: string;
          organisation_id: string;
          participant_id: string;
          severity: Database["public"]["Enums"]["alert_severity"];
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          body?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          organisation_id: string;
          participant_id: string;
          severity?: Database["public"]["Enums"]["alert_severity"];
          title: string;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          body?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          organisation_id?: string;
          participant_id?: string;
          severity?: Database["public"]["Enums"]["alert_severity"];
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "participant_alerts_organisation_id_participant_id_fkey";
            columns: ["organisation_id", "participant_id"];
            isOneToOne: false;
            referencedRelation: "participants";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      participant_contacts: {
        Row: {
          created_at: string;
          email: string | null;
          full_name: string;
          id: string;
          is_primary: boolean;
          organisation_id: string;
          participant_id: string;
          phone: string | null;
          relationship: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          email?: string | null;
          full_name: string;
          id?: string;
          is_primary?: boolean;
          organisation_id: string;
          participant_id: string;
          phone?: string | null;
          relationship?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string | null;
          full_name?: string;
          id?: string;
          is_primary?: boolean;
          organisation_id?: string;
          participant_id?: string;
          phone?: string | null;
          relationship?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "participant_contacts_organisation_id_participant_id_fkey";
            columns: ["organisation_id", "participant_id"];
            isOneToOne: false;
            referencedRelation: "participants";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      participant_goals: {
        Row: {
          created_at: string;
          created_by: string | null;
          details: string | null;
          goal: string;
          id: string;
          organisation_id: string;
          participant_id: string;
          status: Database["public"]["Enums"]["goal_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          details?: string | null;
          goal: string;
          id?: string;
          organisation_id: string;
          participant_id: string;
          status?: Database["public"]["Enums"]["goal_status"];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          details?: string | null;
          goal?: string;
          id?: string;
          organisation_id?: string;
          participant_id?: string;
          status?: Database["public"]["Enums"]["goal_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "participant_goals_organisation_id_participant_id_fkey";
            columns: ["organisation_id", "participant_id"];
            isOneToOne: false;
            referencedRelation: "participants";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      participant_locations: {
        Row: {
          created_at: string;
          location_id: string;
          organisation_id: string;
          participant_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          location_id: string;
          organisation_id: string;
          participant_id: string;
        };
        Update: {
          created_at?: string;
          location_id?: string;
          organisation_id?: string;
          participant_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "participant_locations_organisation_id_location_id_fkey";
            columns: ["organisation_id", "location_id"];
            isOneToOne: false;
            referencedRelation: "service_locations";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "participant_locations_organisation_id_participant_id_fkey";
            columns: ["organisation_id", "participant_id"];
            isOneToOne: false;
            referencedRelation: "participants";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      participant_preferred_workers: {
        Row: {
          created_at: string;
          employee_id: string;
          organisation_id: string;
          participant_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          employee_id: string;
          organisation_id: string;
          participant_id: string;
        };
        Update: {
          created_at?: string;
          employee_id?: string;
          organisation_id?: string;
          participant_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "participant_preferred_workers_organisation_id_employee_id_fkey";
            columns: ["organisation_id", "employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "participant_preferred_workers_organisation_id_participant__fkey";
            columns: ["organisation_id", "participant_id"];
            isOneToOne: false;
            referencedRelation: "participants";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      participant_sensitive_info: {
        Row: {
          communication_preferences: string | null;
          created_at: string;
          important_support_info: string | null;
          organisation_id: string;
          participant_id: string;
          risk_information: string | null;
          support_preferences: string | null;
          support_requirements: string | null;
          updated_at: string;
          updated_by: string | null;
          worker_instructions: string | null;
        };
        ComputedFields: never;
        Insert: {
          communication_preferences?: string | null;
          created_at?: string;
          important_support_info?: string | null;
          organisation_id: string;
          participant_id: string;
          risk_information?: string | null;
          support_preferences?: string | null;
          support_requirements?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          worker_instructions?: string | null;
        };
        Update: {
          communication_preferences?: string | null;
          created_at?: string;
          important_support_info?: string | null;
          organisation_id?: string;
          participant_id?: string;
          risk_information?: string | null;
          support_preferences?: string | null;
          support_requirements?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          worker_instructions?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "participant_sensitive_info_organisation_id_participant_id_fkey";
            columns: ["organisation_id", "participant_id"];
            isOneToOne: false;
            referencedRelation: "participants";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      participants: {
        Row: {
          address_line1: string | null;
          address_line2: string | null;
          archived_at: string | null;
          created_at: string;
          created_by: string | null;
          date_of_birth: string;
          email: string | null;
          first_name: string;
          id: string;
          last_name: string;
          ndis_number: string | null;
          organisation_id: string;
          phone: string | null;
          postcode: string | null;
          preferred_communication: Database["public"]["Enums"]["communication_method"] | null;
          preferred_name: string | null;
          service_commencement_date: string | null;
          source_batch_id: string | null;
          source_reference: string | null;
          state: string | null;
          status: Database["public"]["Enums"]["participant_status"];
          suburb: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          address_line1?: string | null;
          address_line2?: string | null;
          archived_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          date_of_birth: string;
          email?: string | null;
          first_name: string;
          id?: string;
          last_name: string;
          ndis_number?: string | null;
          organisation_id: string;
          phone?: string | null;
          postcode?: string | null;
          preferred_communication?: Database["public"]["Enums"]["communication_method"] | null;
          preferred_name?: string | null;
          service_commencement_date?: string | null;
          source_batch_id?: string | null;
          source_reference?: string | null;
          state?: string | null;
          status?: Database["public"]["Enums"]["participant_status"];
          suburb?: string | null;
          updated_at?: string;
        };
        Update: {
          address_line1?: string | null;
          address_line2?: string | null;
          archived_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          date_of_birth?: string;
          email?: string | null;
          first_name?: string;
          id?: string;
          last_name?: string;
          ndis_number?: string | null;
          organisation_id?: string;
          phone?: string | null;
          postcode?: string | null;
          preferred_communication?: Database["public"]["Enums"]["communication_method"] | null;
          preferred_name?: string | null;
          service_commencement_date?: string | null;
          source_batch_id?: string | null;
          source_reference?: string | null;
          state?: string | null;
          status?: Database["public"]["Enums"]["participant_status"];
          suburb?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "participants_organisation_id_fkey";
            columns: ["organisation_id"];
            isOneToOne: false;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "participants_source_batch_fkey";
            columns: ["organisation_id", "source_batch_id"];
            isOneToOne: false;
            referencedRelation: "migration_batches";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      permissions: {
        Row: {
          description: string;
          key: string;
          label: string;
          module: string;
          self_service: boolean;
          sensitive: boolean;
          sort: number;
        };
        ComputedFields: never;
        Insert: {
          description: string;
          key: string;
          label: string;
          module: string;
          self_service?: boolean;
          sensitive?: boolean;
          sort: number;
        };
        Update: {
          description?: string;
          key?: string;
          label?: string;
          module?: string;
          self_service?: boolean;
          sensitive?: boolean;
          sort?: number;
        };
        Relationships: [];
      };
      progress_note_activity: {
        Row: {
          action: string;
          actor_user_id: string | null;
          comment: string | null;
          id: number;
          note_id: string;
          occurred_at: string;
          organisation_id: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_user_id?: string | null;
          comment?: string | null;
          id?: never;
          note_id: string;
          occurred_at?: string;
          organisation_id: string;
        };
        Update: {
          action?: string;
          actor_user_id?: string | null;
          comment?: string | null;
          id?: never;
          note_id?: string;
          occurred_at?: string;
          organisation_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "progress_note_activity_organisation_id_note_id_fkey";
            columns: ["organisation_id", "note_id"];
            isOneToOne: false;
            referencedRelation: "progress_notes";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      progress_note_amendments: {
        Row: {
          amended_at: string;
          amended_by: string | null;
          from_version: number;
          id: number;
          new_content: NonNullable<Json>;
          note_id: string;
          organisation_id: string;
          previous_content: NonNullable<Json>;
          reason: string;
        };
        ComputedFields: never;
        Insert: {
          amended_at?: string;
          amended_by?: string | null;
          from_version: number;
          id?: never;
          new_content: NonNullable<Json>;
          note_id: string;
          organisation_id: string;
          previous_content: NonNullable<Json>;
          reason: string;
        };
        Update: {
          amended_at?: string;
          amended_by?: string | null;
          from_version?: number;
          id?: never;
          new_content?: NonNullable<Json>;
          note_id?: string;
          organisation_id?: string;
          previous_content?: NonNullable<Json>;
          reason?: string;
        };
        Relationships: [
          {
            foreignKeyName: "progress_note_amendments_organisation_id_note_id_fkey";
            columns: ["organisation_id", "note_id"];
            isOneToOne: false;
            referencedRelation: "progress_notes";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      progress_note_sections: {
        Row: {
          active: boolean;
          code: string;
          created_at: string;
          guidance: string | null;
          id: string;
          label: string;
          organisation_id: string;
          position: number;
          required: boolean;
          required_support_type_ids: string[];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          code: string;
          created_at?: string;
          guidance?: string | null;
          id?: string;
          label: string;
          organisation_id: string;
          position?: number;
          required?: boolean;
          required_support_type_ids?: string[];
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          code?: string;
          created_at?: string;
          guidance?: string | null;
          id?: string;
          label?: string;
          organisation_id?: string;
          position?: number;
          required?: boolean;
          required_support_type_ids?: string[];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "progress_note_sections_organisation_id_fkey";
            columns: ["organisation_id"];
            isOneToOne: false;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
        ];
      };
      progress_notes: {
        Row: {
          approved_at: string | null;
          assignment_id: string;
          content: NonNullable<Json>;
          created_at: string;
          employee_id: string;
          id: string;
          organisation_id: string;
          participant_id: string;
          review_comment: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          shift_id: string;
          status: Database["public"]["Enums"]["note_status"];
          submitted_at: string | null;
          updated_at: string;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          approved_at?: string | null;
          assignment_id: string;
          content?: NonNullable<Json>;
          created_at?: string;
          employee_id: string;
          id?: string;
          organisation_id: string;
          participant_id: string;
          review_comment?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          shift_id: string;
          status?: Database["public"]["Enums"]["note_status"];
          submitted_at?: string | null;
          updated_at?: string;
          version?: number;
        };
        Update: {
          approved_at?: string | null;
          assignment_id?: string;
          content?: NonNullable<Json>;
          created_at?: string;
          employee_id?: string;
          id?: string;
          organisation_id?: string;
          participant_id?: string;
          review_comment?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          shift_id?: string;
          status?: Database["public"]["Enums"]["note_status"];
          submitted_at?: string | null;
          updated_at?: string;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "progress_notes_organisation_id_assignment_id_fkey";
            columns: ["organisation_id", "assignment_id"];
            isOneToOne: false;
            referencedRelation: "shift_assignments";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "progress_notes_organisation_id_employee_id_fkey";
            columns: ["organisation_id", "employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "progress_notes_organisation_id_participant_id_fkey";
            columns: ["organisation_id", "participant_id"];
            isOneToOne: false;
            referencedRelation: "participants";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "progress_notes_organisation_id_shift_id_fkey";
            columns: ["organisation_id", "shift_id"];
            isOneToOne: false;
            referencedRelation: "shifts";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      role_change_events: {
        Row: {
          action: string;
          actor_id: string | null;
          added: string[];
          created_at: string;
          details: NonNullable<Json>;
          id: string;
          organisation_id: string;
          removed: string[];
          role_id: string;
          seq: number;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_id?: string | null;
          added?: string[];
          created_at?: string;
          details?: NonNullable<Json>;
          id?: string;
          organisation_id: string;
          removed?: string[];
          role_id: string;
          seq?: never;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          added?: string[];
          created_at?: string;
          details?: NonNullable<Json>;
          id?: string;
          organisation_id?: string;
          removed?: string[];
          role_id?: string;
          seq?: never;
        };
        Relationships: [
          {
            foreignKeyName: "role_change_events_organisation_id_role_id_fkey";
            columns: ["organisation_id", "role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      role_permissions: {
        Row: {
          organisation_id: string;
          permission_key: string;
          role_id: string;
        };
        ComputedFields: never;
        Insert: {
          organisation_id: string;
          permission_key: string;
          role_id: string;
        };
        Update: {
          organisation_id?: string;
          permission_key?: string;
          role_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "role_permissions_organisation_id_role_id_fkey";
            columns: ["organisation_id", "role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "role_permissions_permission_key_fkey";
            columns: ["permission_key"];
            isOneToOne: false;
            referencedRelation: "permissions";
            referencedColumns: ["key"];
          },
        ];
      };
      roles: {
        Row: {
          active: boolean;
          base_role: Database["public"]["Enums"]["org_role"];
          created_at: string;
          created_by: string | null;
          description: string | null;
          id: string;
          name: string;
          organisation_id: string;
          system_key: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          base_role: Database["public"]["Enums"]["org_role"];
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          name: string;
          organisation_id: string;
          system_key?: string | null;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          base_role?: Database["public"]["Enums"]["org_role"];
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          name?: string;
          organisation_id?: string;
          system_key?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "roles_organisation_id_fkey";
            columns: ["organisation_id"];
            isOneToOne: false;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
        ];
      };
      service_locations: {
        Row: {
          active: boolean;
          address_line1: string | null;
          created_at: string;
          created_by: string | null;
          id: string;
          kind: Database["public"]["Enums"]["location_kind"];
          name: string;
          organisation_id: string;
          phone: string | null;
          postcode: string | null;
          state: string | null;
          suburb: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          address_line1?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          kind?: Database["public"]["Enums"]["location_kind"];
          name: string;
          organisation_id: string;
          phone?: string | null;
          postcode?: string | null;
          state?: string | null;
          suburb?: string | null;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          address_line1?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          kind?: Database["public"]["Enums"]["location_kind"];
          name?: string;
          organisation_id?: string;
          phone?: string | null;
          postcode?: string | null;
          state?: string | null;
          suburb?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "service_locations_organisation_id_fkey";
            columns: ["organisation_id"];
            isOneToOne: false;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
        ];
      };
      shift_assignments: {
        Row: {
          conflicts: Json | null;
          created_at: string;
          created_by: string | null;
          decline_reason: string | null;
          employee_id: string;
          id: string;
          offered_at: string | null;
          organisation_id: string;
          overridden_by: string | null;
          override_reason: string | null;
          responded_at: string | null;
          shift_id: string;
          status: Database["public"]["Enums"]["assignment_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          conflicts?: Json | null;
          created_at?: string;
          created_by?: string | null;
          decline_reason?: string | null;
          employee_id: string;
          id?: string;
          offered_at?: string | null;
          organisation_id: string;
          overridden_by?: string | null;
          override_reason?: string | null;
          responded_at?: string | null;
          shift_id: string;
          status: Database["public"]["Enums"]["assignment_status"];
          updated_at?: string;
        };
        Update: {
          conflicts?: Json | null;
          created_at?: string;
          created_by?: string | null;
          decline_reason?: string | null;
          employee_id?: string;
          id?: string;
          offered_at?: string | null;
          organisation_id?: string;
          overridden_by?: string | null;
          override_reason?: string | null;
          responded_at?: string | null;
          shift_id?: string;
          status?: Database["public"]["Enums"]["assignment_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shift_assignments_organisation_id_employee_id_fkey";
            columns: ["organisation_id", "employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "shift_assignments_organisation_id_shift_id_fkey";
            columns: ["organisation_id", "shift_id"];
            isOneToOne: false;
            referencedRelation: "shifts";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      shift_attendance: {
        Row: {
          assignment_id: string;
          clock_in_at: string | null;
          clock_in_location: Json | null;
          clock_in_method: Database["public"]["Enums"]["attendance_method"] | null;
          clock_in_request_id: string | null;
          clock_out_at: string | null;
          clock_out_location: Json | null;
          clock_out_method: Database["public"]["Enums"]["attendance_method"] | null;
          clock_out_request_id: string | null;
          created_at: string;
          employee_id: string;
          id: string;
          incomplete_tasks: string | null;
          organisation_id: string;
          shift_completed: boolean | null;
          shift_id: string;
          updated_at: string;
          worked_minutes: number | null;
        };
        ComputedFields: never;
        Insert: {
          assignment_id: string;
          clock_in_at?: string | null;
          clock_in_location?: Json | null;
          clock_in_method?: Database["public"]["Enums"]["attendance_method"] | null;
          clock_in_request_id?: string | null;
          clock_out_at?: string | null;
          clock_out_location?: Json | null;
          clock_out_method?: Database["public"]["Enums"]["attendance_method"] | null;
          clock_out_request_id?: string | null;
          created_at?: string;
          employee_id: string;
          id?: string;
          incomplete_tasks?: string | null;
          organisation_id: string;
          shift_completed?: boolean | null;
          shift_id: string;
          updated_at?: string;
          worked_minutes?: never;
        };
        Update: {
          assignment_id?: string;
          clock_in_at?: string | null;
          clock_in_location?: Json | null;
          clock_in_method?: Database["public"]["Enums"]["attendance_method"] | null;
          clock_in_request_id?: string | null;
          clock_out_at?: string | null;
          clock_out_location?: Json | null;
          clock_out_method?: Database["public"]["Enums"]["attendance_method"] | null;
          clock_out_request_id?: string | null;
          created_at?: string;
          employee_id?: string;
          id?: string;
          incomplete_tasks?: string | null;
          organisation_id?: string;
          shift_completed?: boolean | null;
          shift_id?: string;
          updated_at?: string;
          worked_minutes?: never;
        };
        Relationships: [
          {
            foreignKeyName: "shift_attendance_organisation_id_assignment_id_fkey";
            columns: ["organisation_id", "assignment_id"];
            isOneToOne: false;
            referencedRelation: "shift_assignments";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "shift_attendance_organisation_id_employee_id_fkey";
            columns: ["organisation_id", "employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "shift_attendance_organisation_id_shift_id_fkey";
            columns: ["organisation_id", "shift_id"];
            isOneToOne: false;
            referencedRelation: "shifts";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      shift_checklist_items: {
        Row: {
          guidance: string | null;
          id: string;
          label: string;
          organisation_id: string;
          position: number;
          required_credential: Database["public"]["Enums"]["certification_kind"] | null;
          requires_explanation: boolean;
          shift_checklist_id: string;
        };
        ComputedFields: never;
        Insert: {
          guidance?: string | null;
          id?: string;
          label: string;
          organisation_id: string;
          position: number;
          required_credential?: Database["public"]["Enums"]["certification_kind"] | null;
          requires_explanation: boolean;
          shift_checklist_id: string;
        };
        Update: {
          guidance?: string | null;
          id?: string;
          label?: string;
          organisation_id?: string;
          position?: number;
          required_credential?: Database["public"]["Enums"]["certification_kind"] | null;
          requires_explanation?: boolean;
          shift_checklist_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shift_checklist_items_organisation_id_shift_checklist_id_fkey";
            columns: ["organisation_id", "shift_checklist_id"];
            isOneToOne: false;
            referencedRelation: "shift_checklists";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      shift_checklists: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          organisation_id: string;
          shift_id: string;
          started_by: string | null;
          template_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          organisation_id: string;
          shift_id: string;
          started_by?: string | null;
          template_id?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          organisation_id?: string;
          shift_id?: string;
          started_by?: string | null;
          template_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "shift_checklists_organisation_id_shift_id_fkey";
            columns: ["organisation_id", "shift_id"];
            isOneToOne: false;
            referencedRelation: "shifts";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "shift_checklists_organisation_id_template_id_fkey";
            columns: ["organisation_id", "template_id"];
            isOneToOne: false;
            referencedRelation: "checklist_templates";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      shift_events: {
        Row: {
          actor_user_id: string | null;
          details: Json | null;
          employee_id: string | null;
          event: string;
          id: number;
          occurred_at: string;
          organisation_id: string;
          shift_id: string;
        };
        ComputedFields: never;
        Insert: {
          actor_user_id?: string | null;
          details?: Json | null;
          employee_id?: string | null;
          event: string;
          id?: never;
          occurred_at?: string;
          organisation_id: string;
          shift_id: string;
        };
        Update: {
          actor_user_id?: string | null;
          details?: Json | null;
          employee_id?: string | null;
          event?: string;
          id?: never;
          occurred_at?: string;
          organisation_id?: string;
          shift_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shift_events_organisation_id_shift_id_fkey";
            columns: ["organisation_id", "shift_id"];
            isOneToOne: false;
            referencedRelation: "shifts";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      shift_internal_notes: {
        Row: {
          notes: string;
          organisation_id: string;
          shift_id: string;
          updated_at: string;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          notes?: string;
          organisation_id: string;
          shift_id: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          notes?: string;
          organisation_id?: string;
          shift_id?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "shift_internal_notes_organisation_id_shift_id_fkey";
            columns: ["organisation_id", "shift_id"];
            isOneToOne: false;
            referencedRelation: "shifts";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      shift_participants: {
        Row: {
          created_at: string;
          organisation_id: string;
          participant_id: string;
          shift_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          organisation_id: string;
          participant_id: string;
          shift_id: string;
        };
        Update: {
          created_at?: string;
          organisation_id?: string;
          participant_id?: string;
          shift_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shift_participants_organisation_id_participant_id_fkey";
            columns: ["organisation_id", "participant_id"];
            isOneToOne: false;
            referencedRelation: "participants";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "shift_participants_organisation_id_shift_id_fkey";
            columns: ["organisation_id", "shift_id"];
            isOneToOne: false;
            referencedRelation: "shifts";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      shift_recurrences: {
        Row: {
          by_weekday: number[];
          created_at: string;
          created_by: string | null;
          employee_id: string | null;
          end_time: string | null;
          ended_at: string | null;
          ended_reason: string | null;
          ends_on: string | null;
          frequency: Database["public"]["Enums"]["recurrence_frequency"];
          id: string;
          location_id: string | null;
          occurrence_count: number | null;
          organisation_id: string;
          participant_ids: string[];
          required_workers: number | null;
          start_time: string | null;
          starts_on: string;
          support_type_id: string | null;
          title: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          by_weekday?: number[];
          created_at?: string;
          created_by?: string | null;
          employee_id?: string | null;
          end_time?: string | null;
          ended_at?: string | null;
          ended_reason?: string | null;
          ends_on?: string | null;
          frequency: Database["public"]["Enums"]["recurrence_frequency"];
          id?: string;
          location_id?: string | null;
          occurrence_count?: number | null;
          organisation_id: string;
          participant_ids?: string[];
          required_workers?: number | null;
          start_time?: string | null;
          starts_on: string;
          support_type_id?: string | null;
          title?: string | null;
          updated_at?: string;
        };
        Update: {
          by_weekday?: number[];
          created_at?: string;
          created_by?: string | null;
          employee_id?: string | null;
          end_time?: string | null;
          ended_at?: string | null;
          ended_reason?: string | null;
          ends_on?: string | null;
          frequency?: Database["public"]["Enums"]["recurrence_frequency"];
          id?: string;
          location_id?: string | null;
          occurrence_count?: number | null;
          organisation_id?: string;
          participant_ids?: string[];
          required_workers?: number | null;
          start_time?: string | null;
          starts_on?: string;
          support_type_id?: string | null;
          title?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shift_recurrences_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shift_recurrences_location_fk";
            columns: ["organisation_id", "location_id"];
            isOneToOne: false;
            referencedRelation: "service_locations";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "shift_recurrences_organisation_id_fkey";
            columns: ["organisation_id"];
            isOneToOne: false;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
        ];
      };
      shifts: {
        Row: {
          address_line1: string | null;
          cancelled_at: string | null;
          cancelled_reason: string | null;
          category: Database["public"]["Enums"]["shift_category"];
          contact_user_id: string | null;
          created_at: string;
          created_by: string | null;
          description: string | null;
          duplicated_from: string | null;
          ends_at: string;
          id: string;
          location_name: string | null;
          organisation_id: string;
          postcode: string | null;
          recurrence_id: string | null;
          required_workers: number;
          service_location_id: string | null;
          starts_at: string;
          state: string | null;
          status: Database["public"]["Enums"]["shift_status"];
          suburb: string | null;
          support_type_id: string | null;
          title: string;
          updated_at: string;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          address_line1?: string | null;
          cancelled_at?: string | null;
          cancelled_reason?: string | null;
          category: Database["public"]["Enums"]["shift_category"];
          contact_user_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          duplicated_from?: string | null;
          ends_at: string;
          id?: string;
          location_name?: string | null;
          organisation_id: string;
          postcode?: string | null;
          recurrence_id?: string | null;
          required_workers?: number;
          service_location_id?: string | null;
          starts_at: string;
          state?: string | null;
          status?: Database["public"]["Enums"]["shift_status"];
          suburb?: string | null;
          support_type_id?: string | null;
          title: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          address_line1?: string | null;
          cancelled_at?: string | null;
          cancelled_reason?: string | null;
          category?: Database["public"]["Enums"]["shift_category"];
          contact_user_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          duplicated_from?: string | null;
          ends_at?: string;
          id?: string;
          location_name?: string | null;
          organisation_id?: string;
          postcode?: string | null;
          recurrence_id?: string | null;
          required_workers?: number;
          service_location_id?: string | null;
          starts_at?: string;
          state?: string | null;
          status?: Database["public"]["Enums"]["shift_status"];
          suburb?: string | null;
          support_type_id?: string | null;
          title?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "shifts_duplicated_from_fkey";
            columns: ["duplicated_from"];
            isOneToOne: false;
            referencedRelation: "shifts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shifts_organisation_id_fkey";
            columns: ["organisation_id"];
            isOneToOne: false;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shifts_organisation_id_recurrence_id_fkey";
            columns: ["organisation_id", "recurrence_id"];
            isOneToOne: false;
            referencedRelation: "shift_recurrences";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "shifts_service_location_fkey";
            columns: ["organisation_id", "service_location_id"];
            isOneToOne: false;
            referencedRelation: "service_locations";
            referencedColumns: ["organisation_id", "id"];
          },
          {
            foreignKeyName: "shifts_support_type_fkey";
            columns: ["organisation_id", "support_type_id"];
            isOneToOne: false;
            referencedRelation: "support_types";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      support_type_requirements: {
        Row: {
          created_at: string;
          kind: Database["public"]["Enums"]["certification_kind"];
          mandatory: boolean;
          organisation_id: string;
          support_type_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          kind: Database["public"]["Enums"]["certification_kind"];
          mandatory?: boolean;
          organisation_id: string;
          support_type_id: string;
        };
        Update: {
          created_at?: string;
          kind?: Database["public"]["Enums"]["certification_kind"];
          mandatory?: boolean;
          organisation_id?: string;
          support_type_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "support_type_requirements_organisation_id_support_type_id_fkey";
            columns: ["organisation_id", "support_type_id"];
            isOneToOne: false;
            referencedRelation: "support_types";
            referencedColumns: ["organisation_id", "id"];
          },
        ];
      };
      support_types: {
        Row: {
          active: boolean;
          billable: boolean;
          category: Database["public"]["Enums"]["shift_category"];
          created_at: string;
          created_by: string | null;
          default_required_workers: number;
          description: string | null;
          id: string;
          name: string;
          organisation_id: string;
          requires_checklist: boolean;
          sort_order: number;
          travel_billable: boolean;
          updated_at: string;
          worker_instructions: string | null;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          billable?: boolean;
          category?: Database["public"]["Enums"]["shift_category"];
          created_at?: string;
          created_by?: string | null;
          default_required_workers?: number;
          description?: string | null;
          id?: string;
          name: string;
          organisation_id: string;
          requires_checklist?: boolean;
          sort_order?: number;
          travel_billable?: boolean;
          updated_at?: string;
          worker_instructions?: string | null;
        };
        Update: {
          active?: boolean;
          billable?: boolean;
          category?: Database["public"]["Enums"]["shift_category"];
          created_at?: string;
          created_by?: string | null;
          default_required_workers?: number;
          description?: string | null;
          id?: string;
          name?: string;
          organisation_id?: string;
          requires_checklist?: boolean;
          sort_order?: number;
          travel_billable?: boolean;
          updated_at?: string;
          worker_instructions?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "support_types_organisation_id_fkey";
            columns: ["organisation_id"];
            isOneToOne: false;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
        ];
      };
      user_profiles: {
        Row: {
          avatar_path: string | null;
          created_at: string;
          full_name: string;
          id: string;
          last_active_organisation_id: string | null;
          phone: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          avatar_path?: string | null;
          created_at?: string;
          full_name?: string;
          id: string;
          last_active_organisation_id?: string | null;
          phone?: string | null;
          updated_at?: string;
        };
        Update: {
          avatar_path?: string | null;
          created_at?: string;
          full_name?: string;
          id?: string;
          last_active_organisation_id?: string | null;
          phone?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_profiles_last_active_organisation_id_fkey";
            columns: ["last_active_organisation_id"];
            isOneToOne: false;
            referencedRelation: "organisations";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      accept_invitation: { Args: { p_token: string }; Returns: string };
      accept_invitation_by_id: {
        Args: { p_invitation: string };
        Returns: string;
      };
      add_member_as_employee: {
        Args: { p_membership: string };
        Returns: string;
      };
      amend_progress_note: {
        Args: { p_content: Json; p_note: string; p_reason: string };
        Returns: undefined;
      };
      approve_clock_out_note_exception: {
        Args: { p_exception: string; p_note: string };
        Returns: undefined;
      };
      approve_progress_note: {
        Args: { p_comment?: string; p_note: string };
        Returns: undefined;
      };
      assign_member_role: {
        Args: { p_membership: string; p_role: string };
        Returns: undefined;
      };
      assign_worker: {
        Args: {
          p_employee: string;
          p_mode?: string;
          p_override_reason?: string;
          p_shift: string;
        };
        Returns: Json;
      };
      cancel_shift: {
        Args: { p_reason: string; p_shift: string };
        Returns: undefined;
      };
      change_house_pattern: {
        Args: { p: Json; p_scope: string; p_shift: string };
        Returns: Json;
      };
      check_rate_limit: {
        Args: {
          p_key: string;
          p_kind?: string;
          p_limit: number;
          p_window_seconds: number;
        };
        Returns: number;
      };
      clock_in: {
        Args: {
          p_assignment: string;
          p_late_reason?: string;
          p_location?: Json;
          p_request_id: string;
        };
        Returns: Json;
      };
      clock_out: {
        Args: {
          p_assignment: string;
          p_completed: boolean;
          p_early_reason?: string;
          p_incomplete_tasks?: string;
          p_location?: Json;
          p_request_id: string;
        };
        Returns: Json;
      };
      complete_storage_purge: { Args: { p_org: string }; Returns: number };
      correct_attendance: {
        Args: {
          p_assignment: string;
          p_clock_in: string;
          p_clock_out: string;
          p_reason: string;
        };
        Returns: Json;
      };
      create_employee_document: {
        Args: {
          p?: Json;
          p_category: string;
          p_certification?: string;
          p_employee: string;
          p_file_name: string;
          p_path: string;
          p_qualification?: string;
          p_replaces?: string;
        };
        Returns: string;
      };
      create_invitation: {
        Args: {
          p_email: string;
          p_employee?: string;
          p_org: string;
          p_role: Database["public"]["Enums"]["org_role"];
        };
        Returns: string;
      };
      create_organisation: { Args: { p: Json }; Returns: string };
      create_role: {
        Args: {
          p_base_role?: Database["public"]["Enums"]["org_role"];
          p_copy_from?: string;
          p_description?: string;
          p_name: string;
          p_org: string;
        };
        Returns: string;
      };
      create_role_invitation: {
        Args: {
          p_email: string;
          p_employee?: string;
          p_org: string;
          p_role_id: string;
        };
        Returns: string;
      };
      delete_document_draft: { Args: { p_document: string }; Returns: string };
      delete_staffing_requirement: {
        Args: { p_requirement: string };
        Returns: undefined;
      };
      document_access_history: {
        Args: { p_document: string; p_limit?: number };
        Returns: {
          action: string;
          actor_name: string;
          created_at: string;
        }[];
      };
      document_compliance: {
        Args: { p_org: string };
        Returns: {
          category_id: string;
          category_name: string;
          days_left: number;
          document_id: string;
          employee_id: string;
          employee_name: string;
          expires_on: string;
          location_ids: string[];
          replacement_requested: boolean;
          required: boolean;
          restricted: boolean;
          state: string;
        }[];
      };
      employee_removal_preview: { Args: { p_employee: string }; Returns: Json };
      end_house_assignment: {
        Args: { p_assignment: string; p_ends_on: string; p_reason?: string };
        Returns: undefined;
      };
      end_house_pattern: {
        Args: { p_last_date: string; p_reason: string; p_recurrence: string };
        Returns: number;
      };
      extend_house_pattern: {
        Args: {
          p_override_reason?: string;
          p_recurrence: string;
          p_until: string;
        };
        Returns: Json;
      };
      get_invitation: { Args: { p_token: string }; Returns: Json };
      get_shift_conflicts: {
        Args: { p_employee: string; p_shift: string };
        Returns: Json;
      };
      house_coverage: {
        Args: { p_days?: number; p_from: string; p_location: string };
        Returns: {
          confirmed: number;
          ends_at: string;
          label: string;
          offered: number;
          open_shifts: number;
          relief: number;
          required: number;
          requirement_id: string;
          slot_date: string;
          starts_at: string;
        }[];
      };
      list_members: {
        Args: { p_org: string };
        Returns: {
          email: string;
          employee_id: string;
          full_name: string;
          joined_at: string;
          location_ids: string[];
          membership_id: string;
          role: Database["public"]["Enums"]["org_role"];
          role_id: string;
          role_name: string;
          status: Database["public"]["Enums"]["membership_status"];
          user_id: string;
        }[];
      };
      log_document_access: {
        Args: { p_action: string; p_document: string };
        Returns: undefined;
      };
      mark_notifications_read: { Args: { p_org: string }; Returns: number };
      migration_add_rows: {
        Args: { p_batch: string; p_first_row: number; p_rows: Json };
        Returns: number;
      };
      migration_approve: { Args: { p_batch: string }; Returns: undefined };
      migration_cancel: { Args: { p_batch: string }; Returns: undefined };
      migration_create_batch: {
        Args: {
          p_entity: Database["public"]["Enums"]["migration_entity"];
          p_file_name: string;
          p_header: Json;
          p_kind: string;
          p_org: string;
          p_sheet: string;
        };
        Returns: string;
      };
      migration_create_document_batch: {
        Args: {
          p_entries: Json;
          p_file_name: string;
          p_fingerprint: string;
          p_org: string;
        };
        Returns: string;
      };
      migration_delete_template: {
        Args: { p_template: string };
        Returns: undefined;
      };
      migration_discard_document: {
        Args: { p_batch: string; p_reason: string; p_row: number };
        Returns: string;
      };
      migration_fail_document: {
        Args: { p_batch: string; p_reason: string; p_row: number };
        Returns: undefined;
      };
      migration_finish_documents: {
        Args: { p_batch: string };
        Returns: undefined;
      };
      migration_finish_upload: {
        Args: { p_batch: string; p_total: number };
        Returns: undefined;
      };
      migration_finish_validation: {
        Args: { p_batch: string };
        Returns: undefined;
      };
      migration_import_chunk: {
        Args: { p_batch: string; p_limit?: number };
        Returns: Json;
      };
      migration_import_document: {
        Args: { p_batch: string; p_path: string; p_row: number };
        Returns: string;
      };
      migration_rollback_chunk: {
        Args: { p_batch: string; p_limit?: number; p_reason: string };
        Returns: Json;
      };
      migration_save_template: {
        Args: {
          p_entity: Database["public"]["Enums"]["migration_entity"];
          p_mapping: Json;
          p_name: string;
          p_org: string;
        };
        Returns: string;
      };
      migration_set_decision: {
        Args: { p_batch: string; p_decision: string; p_row: number };
        Returns: undefined;
      };
      migration_set_document_row: {
        Args: { p: Json; p_batch: string; p_row: number };
        Returns: undefined;
      };
      migration_set_mapping: {
        Args: { p_batch: string; p_mapping: Json; p_options: Json };
        Returns: undefined;
      };
      migration_validate_chunk: {
        Args: { p_batch: string; p_from: number; p_limit?: number };
        Returns: number;
      };
      my_access: {
        Args: Record<PropertyKey, never>;
        Returns: {
          base_role: Database["public"]["Enums"]["org_role"];
          location_ids: string[];
          organisation_id: string;
          permissions: string[];
          role_id: string;
          role_name: string;
          system_key: string;
        }[];
      };
      my_clock_out_requirements: {
        Args: { p_assignment: string };
        Returns: Json;
      };
      my_invitations: {
        Args: Record<PropertyKey, never>;
        Returns: {
          already_member: boolean;
          expires_at: string;
          id: string;
          invited_by_name: string;
          organisation_id: string;
          organisation_name: string;
          role_name: string;
        }[];
      };
      my_security_overview: { Args: Record<PropertyKey, never>; Returns: Json };
      my_security_status: { Args: Record<PropertyKey, never>; Returns: Json };
      my_suspended_organisations: {
        Args: Record<PropertyKey, never>;
        Returns: {
          name: string;
          organisation_id: string;
          suspended_at: string;
        }[];
      };
      org_passkey_coverage: {
        Args: { p_org: string };
        Returns: {
          full_name: string;
          has_totp: boolean;
          last_passkey_use: string;
          open_recovery: boolean;
          passkeys: number;
          privileged: boolean;
          role_name: string;
          user_id: string;
        }[];
      };
      organisation_end_support_session: {
        Args: { p_reason: string; p_session: string };
        Returns: undefined;
      };
      organisation_support_sessions: {
        Args: { p_org: string };
        Returns: {
          activity: Json;
          approved_by: string;
          ended_at: string;
          expires_at: string;
          id: string;
          reason: string;
          requested_at: string;
          requested_by: string;
          scope: string;
          starts_at: string;
          status: string;
        }[];
      };
      pending_storage_purge: { Args: { p_org: string }; Returns: string[] };
      platform_admins_list: {
        Args: Record<PropertyKey, never>;
        Returns: {
          email: string;
          grant_reason: string;
          granted_at: string;
          granted_by_email: string;
          last_sign_in_at: string;
          mfa_factors: number;
          revoked_at: string;
          role: Database["public"]["Enums"]["platform_role"];
          user_id: string;
        }[];
      };
      platform_audit: {
        Args: { p_before?: number; p_limit?: number; p_org?: string };
        Returns: {
          action: string;
          actor_email: string;
          actor_role: Database["public"]["Enums"]["platform_role"];
          created_at: string;
          id: number;
          metadata: Json;
          organisation: string;
          organisation_id: string;
          outcome: string;
          reason: string;
          target_id: string;
          target_type: string;
        }[];
      };
      platform_grant_role: {
        Args: {
          p_email: string;
          p_reason: string;
          p_role: Database["public"]["Enums"]["platform_role"];
        };
        Returns: string;
      };
      platform_organisation: { Args: { p_org: string }; Returns: Json };
      platform_organisations: {
        Args: { p_search?: string; p_status?: string };
        Returns: {
          abn: string;
          created_at: string;
          employees: number;
          id: string;
          last_activity: string;
          legal_name: string;
          locations: number;
          members: number;
          name: string;
          participants: number;
          plan: string;
          state: string;
          status: string;
        }[];
      };
      platform_overview: { Args: Record<PropertyKey, never>; Returns: Json };
      platform_revoke_role: {
        Args: { p_reason: string; p_user: string };
        Returns: undefined;
      };
      platform_security_settings: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      platform_set_organisation_status: {
        Args: { p_org: string; p_reason: string; p_status: string };
        Returns: Json;
      };
      platform_set_passkey_policy: {
        Args: { p_passkey_from: string; p_step_up_minutes: number };
        Returns: undefined;
      };
      platform_start_passkey_recovery: {
        Args: { p_email: string; p_include_totp?: boolean; p_reason: string };
        Returns: Json;
      };
      platform_support_approve: {
        Args: { p_session: string };
        Returns: undefined;
      };
      platform_support_assign_role: {
        Args: {
          p_membership: string;
          p_reason: string;
          p_role: string;
          p_session: string;
        };
        Returns: undefined;
      };
      platform_support_end: {
        Args: { p_reason?: string; p_session: string };
        Returns: undefined;
      };
      platform_support_sessions: {
        Args: { p_org?: string };
        Returns: {
          approved_by: string;
          ended_at: string;
          expires_at: string;
          id: string;
          minutes: number;
          organisation: string;
          organisation_id: string;
          reason: string;
          requested_at: string;
          requested_by: string;
          requested_by_me: boolean;
          scope: string;
          starts_at: string;
          status: string;
          views: number;
        }[];
      };
      platform_support_start: {
        Args: {
          p_minutes?: number;
          p_org: string;
          p_reason: string;
          p_scope: string;
        };
        Returns: string;
      };
      platform_support_view: {
        Args: { p_section: string; p_session: string };
        Returns: Json;
      };
      platform_whoami: { Args: Record<PropertyKey, never>; Returns: Json };
      pre_request_check: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      preview_house_pattern: {
        Args: { p: Json };
        Returns: {
          conflicts: Json;
          ends_at: string;
          on_date: string;
          starts_at: string;
        }[];
      };
      publish_house_pattern: { Args: { p: Json }; Returns: Json };
      record_account_security_event: {
        Args: { p_kind: string };
        Returns: undefined;
      };
      record_attendance_exception: {
        Args: {
          p_assignment: string;
          p_kind: Database["public"]["Enums"]["attendance_exception_kind"];
          p_reason: string;
          p_shift: string;
        };
        Returns: string;
      };
      refresh_attendance_exceptions: {
        Args: { p_org: string };
        Returns: number;
      };
      remove_assignment: {
        Args: { p_assignment: string; p_reason?: string };
        Returns: undefined;
      };
      remove_employee: {
        Args: { p_confirm_name: string; p_employee: string; p_reason: string };
        Returns: Json;
      };
      request_clock_out_note_exception: {
        Args: { p_assignment: string; p_reason: string };
        Returns: string;
      };
      reschedule_shift: {
        Args: {
          p_local_end: string;
          p_local_start: string;
          p_override_reason?: string;
          p_shift: string;
        };
        Returns: undefined;
      };
      resolve_attendance_exception: {
        Args: { p_exception: string; p_resolution: string };
        Returns: undefined;
      };
      respond_to_shift_offer: {
        Args: { p_accept: boolean; p_assignment: string; p_reason?: string };
        Returns: undefined;
      };
      return_progress_note: {
        Args: { p_comment: string; p_note: string };
        Returns: undefined;
      };
      review_employee_document: {
        Args: { p_decision: string; p_document: string; p_reason?: string };
        Returns: undefined;
      };
      revoke_invitation: { Args: { p_invitation: string }; Returns: undefined };
      role_history: {
        Args: { p_role: string };
        Returns: {
          action: string;
          actor_name: string;
          added: string[];
          created_at: string;
          details: Json;
          id: string;
          removed: string[];
        }[];
      };
      role_members: {
        Args: { p_role: string };
        Returns: {
          email: string;
          full_name: string;
          membership_id: string;
          status: Database["public"]["Enums"]["membership_status"];
        }[];
      };
      save_checklist_response: {
        Args: {
          p_explanation?: string;
          p_item: string;
          p_observation?: string;
          p_status: Database["public"]["Enums"]["checklist_status"];
        };
        Returns: undefined;
      };
      save_document_category: {
        Args: { p: Json; p_org: string };
        Returns: string;
      };
      save_house_assignment: { Args: { p: Json }; Returns: string };
      save_progress_note: {
        Args: { p_assignment: string; p_content: Json; p_participant: string };
        Returns: string;
      };
      save_shift: { Args: { p: Json; p_org: string }; Returns: Json };
      save_staffing_requirement: { Args: { p: Json }; Returns: string };
      set_attendance_location: {
        Args: { p_enabled: boolean; p_org: string };
        Returns: undefined;
      };
      set_clock_out_note_required: {
        Args: { p_org: string; p_required: boolean };
        Returns: undefined;
      };
      set_invitation_scope: {
        Args: { p_all: boolean; p_invitation: string; p_locations?: string[] };
        Returns: undefined;
      };
      set_member_scope: {
        Args: { p_all: boolean; p_locations?: string[]; p_membership: string };
        Returns: undefined;
      };
      set_note_settings: {
        Args: {
          p_ai_assistant: boolean;
          p_org: string;
          p_require_approval: boolean;
        };
        Returns: undefined;
      };
      set_passkey_policy: {
        Args: {
          p_everyone_from: string;
          p_org: string;
          p_privileged_from: string;
        };
        Returns: undefined;
      };
      set_role_active: {
        Args: { p_active: boolean; p_role: string };
        Returns: undefined;
      };
      set_role_permissions: {
        Args: { p_keys: string[]; p_role: string };
        Returns: Json;
      };
      start_passkey_recovery: {
        Args: {
          p_include_totp?: boolean;
          p_org: string;
          p_reason: string;
          p_user: string;
        };
        Returns: Json;
      };
      start_shift_checklists: { Args: { p_shift: string }; Returns: number };
      submit_employee_document: {
        Args: { p_document: string };
        Returns: Database["public"]["Enums"]["document_status"];
      };
      submit_progress_note: { Args: { p_note: string }; Returns: undefined };
      suggest_workers: {
        Args: { p_shift: string };
        Returns: {
          allocation_status: Database["public"]["Enums"]["assignment_status"];
          conflicts: Json;
          employee_id: string;
          full_name: string;
          has_login: boolean;
          job_position: string;
          preferred: boolean;
        }[];
      };
      upcoming_conflicts: {
        Args: { p_days?: number; p_org: string };
        Returns: {
          conflicts: Json;
          employee_id: string;
          employee_name: string;
          shift_id: string;
          starts_at: string;
          title: string;
        }[];
      };
      update_document_draft: {
        Args: { p: Json; p_document: string };
        Returns: undefined;
      };
      update_my_contact_details: {
        Args: { p: Json; p_org: string };
        Returns: undefined;
      };
      update_role: {
        Args: { p_description?: string; p_name: string; p_role: string };
        Returns: undefined;
      };
    };
    Enums: {
      alert_severity: "info" | "warning" | "critical";
      approval_status: "pending" | "approved" | "rejected";
      assignment_status: "offered" | "assigned" | "accepted" | "declined" | "cancelled";
      attendance_exception_kind:
        | "late_arrival"
        | "early_departure"
        | "missed_clock_in"
        | "missed_clock_out"
        | "worker_no_show"
        | "participant_cancellation"
        | "worker_cancellation"
        | "interrupted_shift"
        | "emergency_termination"
        | "missing_progress_note";
      attendance_method: "worker_app" | "manager_entry";
      certification_kind:
        "first_aid" | "cpr" | "manual_handling" | "medication" | "training" | "other";
      check_status: "not_started" | "pending" | "cleared" | "expired" | "barred" | "not_applicable";
      checklist_status:
        | "completed"
        | "not_completed"
        | "not_applicable"
        | "participant_declined"
        | "unable_to_complete";
      communication_method: "phone" | "sms" | "email" | "in_person" | "via_nominee" | "other";
      document_expiry_rule: "required" | "optional" | "none";
      document_status:
        | "draft"
        | "submitted"
        | "under_review"
        | "approved"
        | "rejected"
        | "superseded"
        | "imported";
      employee_status: "active" | "on_leave" | "inactive";
      employment_type: "full_time" | "part_time" | "casual" | "contractor";
      exception_status: "open" | "resolved";
      goal_status: "active" | "achieved" | "discontinued";
      house_assignment_type: "permanent" | "regular" | "relief" | "temporary";
      house_team_role: "member" | "team_leader" | "house_manager";
      location_kind: "head_office" | "branch" | "sil_home" | "community" | "program" | "other";
      membership_status: "active" | "invited" | "suspended" | "org_suspended";
      migration_batch_status:
        | "uploading"
        | "mapping"
        | "validating"
        | "ready"
        | "importing"
        | "imported"
        | "rolling_back"
        | "rolled_back"
        | "cancelled";
      migration_entity: "employees" | "participants" | "employee_documents";
      migration_row_status:
        | "pending"
        | "valid"
        | "invalid"
        | "duplicate"
        | "imported"
        | "skipped"
        | "failed"
        | "rolled_back"
        | "kept";
      note_status: "draft" | "submitted" | "returned" | "approved";
      notification_channel: "in_app" | "email" | "sms" | "push";
      notification_type:
        | "shift_assigned"
        | "shift_changed"
        | "shift_cancelled"
        | "shift_offered"
        | "shift_accepted"
        | "shift_declined"
        | "attendance_exception"
        | "attendance_corrected"
        | "note_submitted"
        | "note_returned"
        | "note_approved"
        | "note_amended"
        | "document_submitted"
        | "document_approved"
        | "document_rejected"
        | "document_replacement_requested"
        | "document_added"
        | "document_expiring"
        | "document_expired"
        | "platform_support"
        | "security_notice";
      org_role: "administrator" | "coordinator" | "support_worker";
      participant_status: "active" | "inactive" | "discharged";
      platform_role: "platform_readonly_admin" | "platform_support_admin" | "platform_superadmin";
      recurrence_frequency: "daily" | "weekly" | "fortnightly";
      shift_category:
        | "community_access"
        | "personal_care"
        | "domestic_assistance"
        | "daily_living_support"
        | "transport"
        | "group_activities"
        | "overnight_support"
        | "sleepover"
        | "active_overnight"
        | "other";
      shift_status:
        | "draft"
        | "open"
        | "offered"
        | "assigned"
        | "accepted"
        | "declined"
        | "in_progress"
        | "completed"
        | "cancelled";
      unavailability_kind: "unavailable" | "leave";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      alert_severity: ["info", "warning", "critical"],
      approval_status: ["pending", "approved", "rejected"],
      assignment_status: ["offered", "assigned", "accepted", "declined", "cancelled"],
      attendance_exception_kind: [
        "late_arrival",
        "early_departure",
        "missed_clock_in",
        "missed_clock_out",
        "worker_no_show",
        "participant_cancellation",
        "worker_cancellation",
        "interrupted_shift",
        "emergency_termination",
        "missing_progress_note",
      ],
      attendance_method: ["worker_app", "manager_entry"],
      certification_kind: [
        "first_aid",
        "cpr",
        "manual_handling",
        "medication",
        "training",
        "other",
      ],
      check_status: ["not_started", "pending", "cleared", "expired", "barred", "not_applicable"],
      checklist_status: [
        "completed",
        "not_completed",
        "not_applicable",
        "participant_declined",
        "unable_to_complete",
      ],
      communication_method: ["phone", "sms", "email", "in_person", "via_nominee", "other"],
      document_expiry_rule: ["required", "optional", "none"],
      document_status: [
        "draft",
        "submitted",
        "under_review",
        "approved",
        "rejected",
        "superseded",
        "imported",
      ],
      employee_status: ["active", "on_leave", "inactive"],
      employment_type: ["full_time", "part_time", "casual", "contractor"],
      exception_status: ["open", "resolved"],
      goal_status: ["active", "achieved", "discontinued"],
      house_assignment_type: ["permanent", "regular", "relief", "temporary"],
      house_team_role: ["member", "team_leader", "house_manager"],
      location_kind: ["head_office", "branch", "sil_home", "community", "program", "other"],
      membership_status: ["active", "invited", "suspended", "org_suspended"],
      migration_batch_status: [
        "uploading",
        "mapping",
        "validating",
        "ready",
        "importing",
        "imported",
        "rolling_back",
        "rolled_back",
        "cancelled",
      ],
      migration_entity: ["employees", "participants", "employee_documents"],
      migration_row_status: [
        "pending",
        "valid",
        "invalid",
        "duplicate",
        "imported",
        "skipped",
        "failed",
        "rolled_back",
        "kept",
      ],
      note_status: ["draft", "submitted", "returned", "approved"],
      notification_channel: ["in_app", "email", "sms", "push"],
      notification_type: [
        "shift_assigned",
        "shift_changed",
        "shift_cancelled",
        "shift_offered",
        "shift_accepted",
        "shift_declined",
        "attendance_exception",
        "attendance_corrected",
        "note_submitted",
        "note_returned",
        "note_approved",
        "note_amended",
        "document_submitted",
        "document_approved",
        "document_rejected",
        "document_replacement_requested",
        "document_added",
        "document_expiring",
        "document_expired",
        "platform_support",
        "security_notice",
      ],
      org_role: ["administrator", "coordinator", "support_worker"],
      participant_status: ["active", "inactive", "discharged"],
      platform_role: ["platform_readonly_admin", "platform_support_admin", "platform_superadmin"],
      recurrence_frequency: ["daily", "weekly", "fortnightly"],
      shift_category: [
        "community_access",
        "personal_care",
        "domestic_assistance",
        "daily_living_support",
        "transport",
        "group_activities",
        "overnight_support",
        "sleepover",
        "active_overnight",
        "other",
      ],
      shift_status: [
        "draft",
        "open",
        "offered",
        "assigned",
        "accepted",
        "declined",
        "in_progress",
        "completed",
        "cancelled",
      ],
      unavailability_kind: ["unavailable", "leave"],
    },
  },
} as const;
