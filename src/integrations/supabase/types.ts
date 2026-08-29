export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      site_settings: {
        Row: {
          id: string;
          key: string;
          value_bn: string;
          value_en: string;
          section: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          key: string;
          value_bn: string;
          value_en: string;
          section: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          key?: string;
          value_bn?: string;
          value_en?: string;
          section?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      notices: {
        Row: {
          id: string;
          title_bn: string;
          title_en: string;
          body_bn: string;
          body_en: string;
          date: string;
          category: string;
          pdf_url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          title_bn: string;
          title_en: string;
          body_bn: string;
          body_en: string;
          date: string;
          category: string;
          pdf_url?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          title_bn?: string;
          title_en?: string;
          body_bn?: string;
          body_en?: string;
          date?: string;
          category?: string;
          pdf_url?: string;
        };
        Relationships: [];
      };
      school_classes: {
        Row: {
          id: string;
          name: string;
          subjects: string[];
          pdf_url: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          subjects?: string[];
          pdf_url?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          subjects?: string[];
          pdf_url?: string;
        };
        Relationships: [];
      };
      student_results: {
        Row: {
          id: string;
          name: string;
          roll: string;
          student_id: string;
          class_name: string;
          rank: string;
          exam_type: string;
          year: string;
          group_name: string;
          subjects: Json;
          photo_url: string;
          override_grade: string | null;
          override_passed: boolean | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          roll: string;
          student_id: string;
          class_name: string;
          rank: string;
          exam_type: string;
          year: string;
          group_name: string;
          subjects: Json;
          photo_url?: string;
          override_grade?: string | null;
          override_passed?: boolean | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          roll?: string;
          student_id?: string;
          class_name?: string;
          rank?: string;
          exam_type?: string;
          year?: string;
          group_name?: string;
          subjects?: Json;
          photo_url?: string;
          override_grade?: string | null;
          override_passed?: boolean | null;
        };
        Relationships: [];
      };
      public_results: {
        Row: {
          id: string;
          title_bn: string;
          title_en: string;
          pdf_url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          title_bn: string;
          title_en: string;
          pdf_url: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          title_bn?: string;
          title_en?: string;
          pdf_url?: string;
        };
        Relationships: [];
      };
      gallery: {
        Row: {
          id: string;
          url: string;
          caption_bn: string;
          caption_en: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          url: string;
          caption_bn?: string;
          caption_en?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          url?: string;
          caption_bn?: string;
          caption_en?: string;
        };
        Relationships: [];
      };
      social_links: {
        Row: {
          id: string;
          platform: string;
          url: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          platform: string;
          url: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          platform?: string;
          url?: string;
        };
        Relationships: [];
      };
      teachers_staff: {
        Row: {
          id: string;
          name: string;
          designation: string;
          index: string;
          mobile_number: string;
          photo_url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name?: string;
          designation?: string;
          index?: string;
          mobile_number?: string;
          photo_url?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          designation?: string;
          index?: string;
          mobile_number?: string;
          photo_url?: string;
        };
        Relationships: [];
      };
      governing_body: {
        Row: {
          id: string;
          name: string;
          designation: string;
          mobile_number: string;
          photo_url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name?: string;
          designation?: string;
          mobile_number?: string;
          photo_url?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          designation?: string;
          mobile_number?: string;
          photo_url?: string;
        };
        Relationships: [];
      };
      students: {
        Row: {
          id: string;
          name: string;
          class_name: string;
          group_name: string;
          academic_year: string;
          roll: string;
          student_id: string;
          reg_number: string;
          father_name: string;
          mother_name: string;
          mobile_number: string;
          photo_url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name?: string;
          class_name?: string;
          group_name?: string;
          academic_year?: string;
          roll?: string;
          student_id?: string;
          reg_number?: string;
          father_name?: string;
          mother_name?: string;
          mobile_number?: string;
          photo_url?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          class_name?: string;
          group_name?: string;
          academic_year?: string;
          roll?: string;
          student_id?: string;
          reg_number?: string;
          father_name?: string;
          mother_name?: string;
          mobile_number?: string;
          photo_url?: string;
        };
        Relationships: [];
      };
      student_fees: {
        Row: {
          id: string;
          student_id: string;
          academic_year: string;
          admission_fee: number;
          session_fee: number;
          halfyearly_fee: number;
          final_fee: number;
          jan_fee: number;
          feb_fee: number;
          mar_fee: number;
          apr_fee: number;
          may_fee: number;
          jun_fee: number;
          jul_fee: number;
          aug_fee: number;
          sep_fee: number;
          oct_fee: number;
          nov_fee: number;
          dec_fee: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id?: string;
          academic_year?: string;
          admission_fee?: number;
          session_fee?: number;
          halfyearly_fee?: number;
          final_fee?: number;
          jan_fee?: number;
          feb_fee?: number;
          mar_fee?: number;
          apr_fee?: number;
          may_fee?: number;
          jun_fee?: number;
          jul_fee?: number;
          aug_fee?: number;
          sep_fee?: number;
          oct_fee?: number;
          nov_fee?: number;
          dec_fee?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          academic_year?: string;
          admission_fee?: number;
          session_fee?: number;
          halfyearly_fee?: number;
          final_fee?: number;
          jan_fee?: number;
          feb_fee?: number;
          mar_fee?: number;
          apr_fee?: number;
          may_fee?: number;
          jun_fee?: number;
          jul_fee?: number;
          aug_fee?: number;
          sep_fee?: number;
          oct_fee?: number;
          nov_fee?: number;
          dec_fee?: number;
        };
        Relationships: [];
      };
      result_pdfs: {
        Row: {
          id: string;
          title: string;
          pdf_url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          title?: string;
          pdf_url?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          pdf_url?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
