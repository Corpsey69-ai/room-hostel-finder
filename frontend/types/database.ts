/**
 * Database type contract for Room & Hostel Finder.
 *
 * Hand-written during Phase 3 so the application is fully typed before a
 * Supabase project exists. Once the project is linked, regenerate and replace:
 *
 *   npx supabase gen types typescript --project-id <id> > types/database.generated.ts
 *
 * Schema source of truth: supabase/migrations/
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "seeker" | "owner" | "admin";
export type PropertyStatus = "draft" | "pending" | "approved" | "rejected" | "archived";
export type InquiryStatus = "pending" | "accepted" | "rejected" | "cancelled" | "completed";
export type RentPeriod = "monthly" | "daily";
export type GenderPreference = "any" | "male" | "female";
export type ReportReason =
  | "fake_listing"
  | "misleading_info"
  | "scam"
  | "already_rented"
  | "inappropriate"
  | "other";
export type ReportStatus = "open" | "reviewing" | "resolved" | "dismissed";
export type ReviewStatus = "pending" | "approved" | "hidden";
export type NotificationType =
  | "inquiry_received"
  | "inquiry_accepted"
  | "inquiry_rejected"
  | "inquiry_cancelled"
  | "property_approved"
  | "property_rejected"
  | "property_reported"
  | "owner_verified"
  | "availability_updated"
  | "account_suspended";

type Timestamp = string;

interface Table<Row, Insert = Partial<Row>, Update = Partial<Row>> {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
}

export interface Database {
  public: {
    Tables: {
      profiles: Table<
        {
          id: string;
          role: UserRole;
          full_name: string;
          email: string;
          phone: string | null;
          avatar_url: string | null;
          is_verified: boolean;
          is_suspended: boolean;
          bio: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        },
        {
          id: string;
          role?: UserRole;
          full_name: string;
          email: string;
          phone?: string | null;
          avatar_url?: string | null;
          is_verified?: boolean;
          is_suspended?: boolean;
          bio?: string | null;
        }
      >;

      owner_profiles: Table<
        {
          id: string;
          user_id: string;
          business_name: string | null;
          address: string | null;
          id_document_url: string | null;
          verification_note: string | null;
          verified_at: Timestamp | null;
          response_rate: number | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        },
        {
          user_id: string;
          business_name?: string | null;
          address?: string | null;
          id_document_url?: string | null;
        }
      >;

      categories: Table<
        {
          id: string;
          slug: string;
          name: string;
          description: string | null;
          is_active: boolean;
          sort_order: number;
          created_at: Timestamp;
        },
        {
          slug: string;
          name: string;
          description?: string | null;
          is_active?: boolean;
          sort_order?: number;
        }
      >;

      properties: Table<
        {
          id: string;
          owner_id: string;
          category_id: string;
          title: string;
          slug: string;
          description: string;
          city: string;
          area: string | null;
          neighborhood: string | null;
          address_public: string | null;
          latitude: number | null;
          longitude: number | null;
          rent_amount: number;
          rent_period: RentPeriod;
          deposit: number | null;
          total_rooms: number;
          available_rooms: number;
          max_occupants: number;
          gender_preference: GenderPreference;
          is_furnished: boolean;
          status: PropertyStatus;
          is_featured: boolean;
          rejection_reason: string | null;
          rules: string[] | null;
          total_views: number;
          published_at: Timestamp | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        },
        {
          owner_id: string;
          category_id: string;
          title: string;
          slug: string;
          description: string;
          city: string;
          area?: string | null;
          neighborhood?: string | null;
          address_public?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          rent_amount: number;
          rent_period?: RentPeriod;
          deposit?: number | null;
          total_rooms?: number;
          available_rooms?: number;
          max_occupants?: number;
          gender_preference?: GenderPreference;
          is_furnished?: boolean;
          status?: PropertyStatus;
          rules?: string[] | null;
        }
      >;

      property_images: Table<
        {
          id: string;
          property_id: string;
          storage_path: string;
          public_url: string;
          alt_text: string | null;
          sort_order: number;
          is_cover: boolean;
          created_at: Timestamp;
        },
        {
          property_id: string;
          storage_path: string;
          public_url: string;
          alt_text?: string | null;
          sort_order?: number;
          is_cover?: boolean;
        }
      >;

      amenities: Table<
        {
          id: string;
          slug: string;
          name: string;
          icon: string | null;
          group: string | null;
          is_active: boolean;
        },
        { slug: string; name: string; icon?: string | null; group?: string | null }
      >;

      property_amenities: Table<{
        property_id: string;
        amenity_id: string;
        created_at: Timestamp;
      }>;

      inquiries: Table<
        {
          id: string;
          property_id: string;
          seeker_id: string;
          message: string;
          move_in_date: string | null;
          occupants: number;
          status: InquiryStatus;
          owner_response: string | null;
          responded_at: Timestamp | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        },
        {
          property_id: string;
          seeker_id: string;
          message: string;
          move_in_date?: string | null;
          occupants?: number;
          status?: InquiryStatus;
        }
      >;

      favorites: Table<{
        user_id: string;
        property_id: string;
        created_at: Timestamp;
      }>;

      recently_viewed: Table<
        {
          id: string;
          user_id: string;
          property_id: string;
          viewed_at: Timestamp;
        },
        { user_id: string; property_id: string }
      >;

      property_views: Table<{
        id: string;
        property_id: string;
        viewer_id: string | null;
        viewed_on: string;
        created_at: Timestamp;
      }>;

      notifications: Table<
        {
          id: string;
          user_id: string;
          type: NotificationType;
          title: string;
          body: string;
          link: string | null;
          is_read: boolean;
          created_at: Timestamp;
        },
        {
          user_id: string;
          type: NotificationType;
          title: string;
          body: string;
          link?: string | null;
        }
      >;

      reports: Table<
        {
          id: string;
          property_id: string;
          reporter_id: string;
          reason: ReportReason;
          details: string | null;
          status: ReportStatus;
          resolved_by: string | null;
          resolution_note: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        },
        {
          property_id: string;
          reporter_id: string;
          reason: ReportReason;
          details?: string | null;
          status?: ReportStatus;
        }
      >;

      reviews: Table<
        {
          id: string;
          property_id: string;
          reviewer_id: string;
          rating: number;
          comment: string | null;
          status: ReviewStatus;
          created_at: Timestamp;
        },
        {
          property_id: string;
          reviewer_id: string;
          rating: number;
          comment?: string | null;
        }
      >;

      admin_activity_logs: Table<
        {
          id: string;
          actor_id: string;
          action: string;
          entity_type: string;
          entity_id: string | null;
          metadata: Json | null;
          created_at: Timestamp;
        },
        {
          actor_id: string;
          action: string;
          entity_type: string;
          entity_id?: string | null;
          metadata?: Json | null;
        }
      >;
    };

    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: UserRole;
      property_status: PropertyStatus;
      inquiry_status: InquiryStatus;
      rent_period: RentPeriod;
      gender_preference: GenderPreference;
      report_reason: ReportReason;
      report_status: ReportStatus;
      review_status: ReviewStatus;
      notification_type: NotificationType;
    };
    CompositeTypes: Record<string, never>;
  };
}

/** Table row aliases used across the application. */
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type OwnerProfile = Database["public"]["Tables"]["owner_profiles"]["Row"];
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Property = Database["public"]["Tables"]["properties"]["Row"];
export type PropertyImage = Database["public"]["Tables"]["property_images"]["Row"];
export type Amenity = Database["public"]["Tables"]["amenities"]["Row"];
export type Inquiry = Database["public"]["Tables"]["inquiries"]["Row"];
export type Favorite = Database["public"]["Tables"]["favorites"]["Row"];
export type Notification = Database["public"]["Tables"]["notifications"]["Row"];
export type Report = Database["public"]["Tables"]["reports"]["Row"];
export type Review = Database["public"]["Tables"]["reviews"]["Row"];
export type ActivityLog = Database["public"]["Tables"]["admin_activity_logs"]["Row"];
