export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18";
  };
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      admin_audit_log: {
        Row: {
          action: string;
          actor_id: string | null;
          created_at: string;
          entity_id: string;
          entity_type: string;
          id: string;
          metadata: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_id?: string | null;
          created_at?: string;
          entity_id: string;
          entity_type: string;
          id?: string;
          metadata?: NonNullable<Json>;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          created_at?: string;
          entity_id?: string;
          entity_type?: string;
          id?: string;
          metadata?: NonNullable<Json>;
        };
        Relationships: [];
      };
      athlete_game_stat_exclusions: {
        Row: {
          athlete_id: string;
          created_at: string;
          excluded: boolean;
          fixture_id: string;
          id: string;
          reason: string;
          ruled_at: string;
          ruled_by: string;
        };
        ComputedFields: never;
        Insert: {
          athlete_id: string;
          created_at?: string;
          excluded?: boolean;
          fixture_id: string;
          id?: string;
          reason: string;
          ruled_at?: string;
          ruled_by: string;
        };
        Update: {
          athlete_id?: string;
          created_at?: string;
          excluded?: boolean;
          fixture_id?: string;
          id?: string;
          reason?: string;
          ruled_at?: string;
          ruled_by?: string;
        };
        Relationships: [
          {
            foreignKeyName: "athlete_game_stat_exclusions_athlete_id_fkey";
            columns: ["athlete_id"];
            isOneToOne: false;
            referencedRelation: "athletes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "athlete_game_stat_exclusions_fixture_id_fkey";
            columns: ["fixture_id"];
            isOneToOne: false;
            referencedRelation: "fixtures";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "athlete_game_stat_exclusions_fixture_id_fkey";
            columns: ["fixture_id"];
            isOneToOne: false;
            referencedRelation: "tournament_bracket";
            referencedColumns: ["fixture_id"];
          },
        ];
      };
      athlete_game_stat_revisions: {
        Row: {
          athlete_game_stat_id: string;
          created_at: string;
          id: string;
          is_initial: boolean;
          participation_status: string;
          rejection_reason: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          revision_number: number;
          stat_values: NonNullable<Json>;
          status: string;
          submitted_at: string | null;
          submitted_by: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          athlete_game_stat_id: string;
          created_at?: string;
          id?: string;
          is_initial?: boolean;
          participation_status?: string;
          rejection_reason?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          revision_number: number;
          stat_values?: NonNullable<Json>;
          status?: string;
          submitted_at?: string | null;
          submitted_by?: string | null;
          updated_at?: string;
        };
        Update: {
          athlete_game_stat_id?: string;
          created_at?: string;
          id?: string;
          is_initial?: boolean;
          participation_status?: string;
          rejection_reason?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          revision_number?: number;
          stat_values?: NonNullable<Json>;
          status?: string;
          submitted_at?: string | null;
          submitted_by?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "athlete_game_stat_revisions_athlete_game_stat_id_fkey";
            columns: ["athlete_game_stat_id"];
            isOneToOne: false;
            referencedRelation: "athlete_game_stats";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "athlete_game_stat_revisions_athlete_game_stat_id_fkey";
            columns: ["athlete_game_stat_id"];
            isOneToOne: false;
            referencedRelation: "official_athlete_game_stats";
            referencedColumns: ["id"];
          },
        ];
      };
      athlete_game_stats: {
        Row: {
          athlete_id: string;
          catches: number;
          created_at: string;
          drops: number;
          fixture_id: string;
          flags_pulled: number;
          id: string;
          Int_caught: number;
          Int_returned: number;
          Int_thrown: number;
          interceptions: number;
          participation_status: string;
          pass_1PAT: number;
          pass_2PAT: number;
          pass_attempts: number;
          pass_breakups: number;
          pass_completions: number;
          passing_touchdowns: number;
          passing_yards: number;
          pat_interception_returns: number;
          rec_yards: number;
          receiving_1PATs: number;
          receiving_2PATs: number;
          receiving_touchdowns: number;
          receptions: number;
          rejection_reason: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          rush_attempts: number;
          rushing_1PATs: number;
          rushing_2PATs: number;
          rushing_touchdowns: number;
          rushing_yards: number;
          Sacks: number;
          safeties: number;
          submission_id: string;
          submitted_at: string;
          submitted_by: string | null;
          targets: number;
          team_id: string;
          touchdowns: number;
          updated_at: string;
          verification_status: Database["public"]["Enums"]["verification_status"];
        };
        ComputedFields: never;
        Insert: {
          athlete_id: string;
          catches?: number;
          created_at?: string;
          drops?: number;
          fixture_id: string;
          flags_pulled?: number;
          id?: string;
          Int_caught?: number;
          Int_returned?: number;
          Int_thrown?: number;
          interceptions?: number;
          participation_status?: string;
          pass_1PAT?: number;
          pass_2PAT?: number;
          pass_attempts?: number;
          pass_breakups?: number;
          pass_completions?: number;
          passing_touchdowns?: number;
          passing_yards?: number;
          pat_interception_returns?: number;
          rec_yards?: number;
          receiving_1PATs?: number;
          receiving_2PATs?: number;
          receiving_touchdowns?: number;
          receptions?: number;
          rejection_reason?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          rush_attempts?: number;
          rushing_1PATs?: number;
          rushing_2PATs?: number;
          rushing_touchdowns?: number;
          rushing_yards?: number;
          Sacks?: number;
          safeties?: number;
          submission_id: string;
          submitted_at?: string;
          submitted_by?: string | null;
          targets?: number;
          team_id: string;
          touchdowns?: number;
          updated_at?: string;
          verification_status?: Database["public"]["Enums"]["verification_status"];
        };
        Update: {
          athlete_id?: string;
          catches?: number;
          created_at?: string;
          drops?: number;
          fixture_id?: string;
          flags_pulled?: number;
          id?: string;
          Int_caught?: number;
          Int_returned?: number;
          Int_thrown?: number;
          interceptions?: number;
          participation_status?: string;
          pass_1PAT?: number;
          pass_2PAT?: number;
          pass_attempts?: number;
          pass_breakups?: number;
          pass_completions?: number;
          passing_touchdowns?: number;
          passing_yards?: number;
          pat_interception_returns?: number;
          rec_yards?: number;
          receiving_1PATs?: number;
          receiving_2PATs?: number;
          receiving_touchdowns?: number;
          receptions?: number;
          rejection_reason?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          rush_attempts?: number;
          rushing_1PATs?: number;
          rushing_2PATs?: number;
          rushing_touchdowns?: number;
          rushing_yards?: number;
          Sacks?: number;
          safeties?: number;
          submission_id?: string;
          submitted_at?: string;
          submitted_by?: string | null;
          targets?: number;
          team_id?: string;
          touchdowns?: number;
          updated_at?: string;
          verification_status?: Database["public"]["Enums"]["verification_status"];
        };
        Relationships: [
          {
            foreignKeyName: "athlete_game_stats_athlete_id_fkey";
            columns: ["athlete_id"];
            isOneToOne: false;
            referencedRelation: "athletes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "athlete_game_stats_fixture_id_fkey";
            columns: ["fixture_id"];
            isOneToOne: false;
            referencedRelation: "fixtures";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "athlete_game_stats_fixture_id_fkey";
            columns: ["fixture_id"];
            isOneToOne: false;
            referencedRelation: "tournament_bracket";
            referencedColumns: ["fixture_id"];
          },
          {
            foreignKeyName: "athlete_game_stats_submission_id_fkey";
            columns: ["submission_id"];
            isOneToOne: false;
            referencedRelation: "fixture_stat_submissions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "athlete_game_stats_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
        ];
      };
      athlete_private: {
        Row: {
          athlete_id: string;
          contact_email: string | null;
          contact_phone: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          athlete_id: string;
          contact_email?: string | null;
          contact_phone?: string | null;
          updated_at?: string;
        };
        Update: {
          athlete_id?: string;
          contact_email?: string | null;
          contact_phone?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "athlete_private_athlete_id_fkey";
            columns: ["athlete_id"];
            isOneToOne: true;
            referencedRelation: "athletes";
            referencedColumns: ["id"];
          },
        ];
      };
      athlete_private_records: {
        Row: {
          athlete_id: string;
          contact_email: string | null;
          contact_phone: string | null;
          created_at: string;
          medical_clearance: string;
          medical_cleared_on: string | null;
          medical_expires_on: string | null;
          medical_notes: string | null;
          national_id: string | null;
          passport_expires_on: string | null;
          passport_number: string | null;
          updated_at: string;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          athlete_id: string;
          contact_email?: string | null;
          contact_phone?: string | null;
          created_at?: string;
          medical_clearance?: string;
          medical_cleared_on?: string | null;
          medical_expires_on?: string | null;
          medical_notes?: string | null;
          national_id?: string | null;
          passport_expires_on?: string | null;
          passport_number?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          athlete_id?: string;
          contact_email?: string | null;
          contact_phone?: string | null;
          created_at?: string;
          medical_clearance?: string;
          medical_cleared_on?: string | null;
          medical_expires_on?: string | null;
          medical_notes?: string | null;
          national_id?: string | null;
          passport_expires_on?: string | null;
          passport_number?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "athlete_private_records_athlete_id_fkey";
            columns: ["athlete_id"];
            isOneToOne: true;
            referencedRelation: "athletes";
            referencedColumns: ["id"];
          },
        ];
      };
      athletes: {
        Row: {
          bio: string | null;
          claimed_at: string | null;
          contact_visibility: string;
          created_at: string;
          created_by: string | null;
          date_of_birth: string | null;
          deleted_at: string | null;
          dominant_hand: string | null;
          full_name: string;
          gender: string | null;
          height_cm: number | null;
          home_city: string | null;
          id: string;
          nationality: string | null;
          parental_consent: boolean;
          parental_consent_at: string | null;
          photo_url: string | null;
          preferred_jersey_number: number | null;
          primary_position: string | null;
          profile_user_id: string | null;
          secondary_positions: string[];
          slug: string;
          social_links: NonNullable<Json>;
          started_playing_year: number | null;
          updated_at: string;
          verified: boolean;
          verified_at: string | null;
          visibility: string;
          weight_kg: number | null;
        };
        ComputedFields: never;
        Insert: {
          bio?: string | null;
          claimed_at?: string | null;
          contact_visibility?: string;
          created_at?: string;
          created_by?: string | null;
          date_of_birth?: string | null;
          deleted_at?: string | null;
          dominant_hand?: string | null;
          full_name: string;
          gender?: string | null;
          height_cm?: number | null;
          home_city?: string | null;
          id?: string;
          nationality?: string | null;
          parental_consent?: boolean;
          parental_consent_at?: string | null;
          photo_url?: string | null;
          preferred_jersey_number?: number | null;
          primary_position?: string | null;
          profile_user_id?: string | null;
          secondary_positions?: string[];
          slug: string;
          social_links?: NonNullable<Json>;
          started_playing_year?: number | null;
          updated_at?: string;
          verified?: boolean;
          verified_at?: string | null;
          visibility?: string;
          weight_kg?: number | null;
        };
        Update: {
          bio?: string | null;
          claimed_at?: string | null;
          contact_visibility?: string;
          created_at?: string;
          created_by?: string | null;
          date_of_birth?: string | null;
          deleted_at?: string | null;
          dominant_hand?: string | null;
          full_name?: string;
          gender?: string | null;
          height_cm?: number | null;
          home_city?: string | null;
          id?: string;
          nationality?: string | null;
          parental_consent?: boolean;
          parental_consent_at?: string | null;
          photo_url?: string | null;
          preferred_jersey_number?: number | null;
          primary_position?: string | null;
          profile_user_id?: string | null;
          secondary_positions?: string[];
          slug?: string;
          social_links?: NonNullable<Json>;
          started_playing_year?: number | null;
          updated_at?: string;
          verified?: boolean;
          verified_at?: string | null;
          visibility?: string;
          weight_kg?: number | null;
        };
        Relationships: [];
      };
      external_source_refs: {
        Row: {
          created_at: string;
          entity_id: string;
          entity_type: string;
          external_id: string;
          id: string;
          metadata: NonNullable<Json>;
          source_system: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          entity_id: string;
          entity_type: string;
          external_id: string;
          id?: string;
          metadata?: NonNullable<Json>;
          source_system: string;
        };
        Update: {
          created_at?: string;
          entity_id?: string;
          entity_type?: string;
          external_id?: string;
          id?: string;
          metadata?: NonNullable<Json>;
          source_system?: string;
        };
        Relationships: [];
      };
      fixture_disputes: {
        Row: {
          created_at: string;
          fixture_id: string;
          id: string;
          raised_by: string | null;
          reason: string;
          resolution_note: string | null;
          resolved_at: string | null;
          resolved_by: string | null;
          status: string;
          team_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          fixture_id: string;
          id?: string;
          raised_by?: string | null;
          reason: string;
          resolution_note?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          status?: string;
          team_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          fixture_id?: string;
          id?: string;
          raised_by?: string | null;
          reason?: string;
          resolution_note?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          status?: string;
          team_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fixture_disputes_fixture_id_fkey";
            columns: ["fixture_id"];
            isOneToOne: false;
            referencedRelation: "fixtures";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fixture_disputes_fixture_id_fkey";
            columns: ["fixture_id"];
            isOneToOne: false;
            referencedRelation: "tournament_bracket";
            referencedColumns: ["fixture_id"];
          },
          {
            foreignKeyName: "fixture_disputes_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
        ];
      };
      fixture_stat_roster_snapshot: {
        Row: {
          athlete_id: string;
          created_at: string;
          jersey_number: number;
          position: string;
          roster_entry_id: string;
          submission_id: string;
          team_id: string;
        };
        ComputedFields: never;
        Insert: {
          athlete_id: string;
          created_at?: string;
          jersey_number: number;
          position: string;
          roster_entry_id: string;
          submission_id: string;
          team_id: string;
        };
        Update: {
          athlete_id?: string;
          created_at?: string;
          jersey_number?: number;
          position?: string;
          roster_entry_id?: string;
          submission_id?: string;
          team_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fixture_stat_roster_snapshot_athlete_id_fkey";
            columns: ["athlete_id"];
            isOneToOne: false;
            referencedRelation: "athletes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fixture_stat_roster_snapshot_roster_entry_id_fkey";
            columns: ["roster_entry_id"];
            isOneToOne: false;
            referencedRelation: "tournament_roster_entries";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fixture_stat_roster_snapshot_submission_id_fkey";
            columns: ["submission_id"];
            isOneToOne: false;
            referencedRelation: "fixture_stat_submissions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fixture_stat_roster_snapshot_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
        ];
      };
      fixture_stat_submissions: {
        Row: {
          away_unattributed_safeties: number;
          created_at: string;
          fixture_id: string;
          home_unattributed_safeties: number;
          id: string;
          roster_snapshot_at: string;
          started_at: string;
          started_by: string;
          status: string;
          submitted_at: string | null;
          submitted_by: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          away_unattributed_safeties?: number;
          created_at?: string;
          fixture_id: string;
          home_unattributed_safeties?: number;
          id?: string;
          roster_snapshot_at?: string;
          started_at?: string;
          started_by: string;
          status?: string;
          submitted_at?: string | null;
          submitted_by?: string | null;
          updated_at?: string;
        };
        Update: {
          away_unattributed_safeties?: number;
          created_at?: string;
          fixture_id?: string;
          home_unattributed_safeties?: number;
          id?: string;
          roster_snapshot_at?: string;
          started_at?: string;
          started_by?: string;
          status?: string;
          submitted_at?: string | null;
          submitted_by?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fixture_stat_submissions_fixture_id_fkey";
            columns: ["fixture_id"];
            isOneToOne: true;
            referencedRelation: "fixtures";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fixture_stat_submissions_fixture_id_fkey";
            columns: ["fixture_id"];
            isOneToOne: true;
            referencedRelation: "tournament_bracket";
            referencedColumns: ["fixture_id"];
          },
        ];
      };
      fixtures: {
        Row: {
          attendance: number | null;
          away_team_id: string;
          created_at: string;
          home_team_id: string;
          id: string;
          leg: number;
          match_no: number | null;
          pitch: string | null;
          referee_name: string | null;
          round: number | null;
          scheduled_at: string;
          stage_id: string | null;
          status: Database["public"]["Enums"]["fixture_status"];
          tournament_id: string;
          updated_at: string;
          venue: string | null;
          void_reason: string | null;
          voided_at: string | null;
          voided_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          attendance?: number | null;
          away_team_id: string;
          created_at?: string;
          home_team_id: string;
          id?: string;
          leg?: number;
          match_no?: number | null;
          pitch?: string | null;
          referee_name?: string | null;
          round?: number | null;
          scheduled_at: string;
          stage_id?: string | null;
          status?: Database["public"]["Enums"]["fixture_status"];
          tournament_id: string;
          updated_at?: string;
          venue?: string | null;
          void_reason?: string | null;
          voided_at?: string | null;
          voided_by?: string | null;
        };
        Update: {
          attendance?: number | null;
          away_team_id?: string;
          created_at?: string;
          home_team_id?: string;
          id?: string;
          leg?: number;
          match_no?: number | null;
          pitch?: string | null;
          referee_name?: string | null;
          round?: number | null;
          scheduled_at?: string;
          stage_id?: string | null;
          status?: Database["public"]["Enums"]["fixture_status"];
          tournament_id?: string;
          updated_at?: string;
          venue?: string | null;
          void_reason?: string | null;
          voided_at?: string | null;
          voided_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "fixtures_away_team_id_fkey";
            columns: ["away_team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fixtures_home_team_id_fkey";
            columns: ["home_team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fixtures_stage_matches_tournament";
            columns: ["stage_id", "tournament_id"];
            isOneToOne: false;
            referencedRelation: "tournament_stages";
            referencedColumns: ["id", "tournament_id"];
          },
          {
            foreignKeyName: "fixtures_tournament_id_fkey";
            columns: ["tournament_id"];
            isOneToOne: false;
            referencedRelation: "tournaments";
            referencedColumns: ["id"];
          },
        ];
      };
      invitations: {
        Row: {
          accepted_at: string | null;
          accepted_by: string | null;
          athlete_id: string | null;
          created_at: string;
          email: string;
          expires_at: string;
          id: string;
          invited_by: string | null;
          league_id: string | null;
          organization_id: string | null;
          revoked_at: string | null;
          sent_at: string;
          status: Database["public"]["Enums"]["invitation_status"];
          team_id: string | null;
          token_hash: string;
          type: Database["public"]["Enums"]["invitation_type"];
        };
        ComputedFields: never;
        Insert: {
          accepted_at?: string | null;
          accepted_by?: string | null;
          athlete_id?: string | null;
          created_at?: string;
          email: string;
          expires_at: string;
          id?: string;
          invited_by?: string | null;
          league_id?: string | null;
          organization_id?: string | null;
          revoked_at?: string | null;
          sent_at?: string;
          status?: Database["public"]["Enums"]["invitation_status"];
          team_id?: string | null;
          token_hash: string;
          type: Database["public"]["Enums"]["invitation_type"];
        };
        Update: {
          accepted_at?: string | null;
          accepted_by?: string | null;
          athlete_id?: string | null;
          created_at?: string;
          email?: string;
          expires_at?: string;
          id?: string;
          invited_by?: string | null;
          league_id?: string | null;
          organization_id?: string | null;
          revoked_at?: string | null;
          sent_at?: string;
          status?: Database["public"]["Enums"]["invitation_status"];
          team_id?: string | null;
          token_hash?: string;
          type?: Database["public"]["Enums"]["invitation_type"];
        };
        Relationships: [
          {
            foreignKeyName: "invitations_athlete_id_fkey";
            columns: ["athlete_id"];
            isOneToOne: false;
            referencedRelation: "athletes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "invitations_league_id_fkey";
            columns: ["league_id"];
            isOneToOne: false;
            referencedRelation: "leagues";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "invitations_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "invitations_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
        ];
      };
      leagues: {
        Row: {
          claimed_at: string | null;
          commissioner_name: string | null;
          competition_level: string | null;
          country: string | null;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          description: string | null;
          format: string | null;
          id: string;
          logo_url: string | null;
          max_teams: number | null;
          name: string;
          organization_id: string | null;
          region: string | null;
          roster_limit: number | null;
          rulebook: string | null;
          short_code: string | null;
          slug: string;
          social_links: NonNullable<Json>;
          updated_at: string;
          verified: boolean;
        };
        ComputedFields: never;
        Insert: {
          claimed_at?: string | null;
          commissioner_name?: string | null;
          competition_level?: string | null;
          country?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          description?: string | null;
          format?: string | null;
          id?: string;
          logo_url?: string | null;
          max_teams?: number | null;
          name: string;
          organization_id?: string | null;
          region?: string | null;
          roster_limit?: number | null;
          rulebook?: string | null;
          short_code?: string | null;
          slug: string;
          social_links?: NonNullable<Json>;
          updated_at?: string;
          verified?: boolean;
        };
        Update: {
          claimed_at?: string | null;
          commissioner_name?: string | null;
          competition_level?: string | null;
          country?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          description?: string | null;
          format?: string | null;
          id?: string;
          logo_url?: string | null;
          max_teams?: number | null;
          name?: string;
          organization_id?: string | null;
          region?: string | null;
          roster_limit?: number | null;
          rulebook?: string | null;
          short_code?: string | null;
          slug?: string;
          social_links?: NonNullable<Json>;
          updated_at?: string;
          verified?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "leagues_format_fkey";
            columns: ["format"];
            isOneToOne: false;
            referencedRelation: "ref_formats";
            referencedColumns: ["key"];
          },
          {
            foreignKeyName: "leagues_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      organizations: {
        Row: {
          acronym: string | null;
          affiliation_scope: string | null;
          country: string | null;
          created_at: string;
          description: string | null;
          founded_year: number | null;
          headquarters_city: string | null;
          id: string;
          logo_url: string | null;
          name: string;
          parent_organization_id: string | null;
          president_name: string | null;
          region: string | null;
          rulebook: string | null;
          slug: string;
          updated_at: string;
          verified: boolean;
        };
        ComputedFields: never;
        Insert: {
          acronym?: string | null;
          affiliation_scope?: string | null;
          country?: string | null;
          created_at?: string;
          description?: string | null;
          founded_year?: number | null;
          headquarters_city?: string | null;
          id?: string;
          logo_url?: string | null;
          name: string;
          parent_organization_id?: string | null;
          president_name?: string | null;
          region?: string | null;
          rulebook?: string | null;
          slug: string;
          updated_at?: string;
          verified?: boolean;
        };
        Update: {
          acronym?: string | null;
          affiliation_scope?: string | null;
          country?: string | null;
          created_at?: string;
          description?: string | null;
          founded_year?: number | null;
          headquarters_city?: string | null;
          id?: string;
          logo_url?: string | null;
          name?: string;
          parent_organization_id?: string | null;
          president_name?: string | null;
          region?: string | null;
          rulebook?: string | null;
          slug?: string;
          updated_at?: string;
          verified?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "organizations_parent_organization_id_fkey";
            columns: ["parent_organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          deleted_at: string | null;
          full_name: string | null;
          id: string;
          platform_role: Database["public"]["Enums"]["platform_role"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          full_name?: string | null;
          id: string;
          platform_role?: Database["public"]["Enums"]["platform_role"];
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          deleted_at?: string | null;
          full_name?: string | null;
          id?: string;
          platform_role?: Database["public"]["Enums"]["platform_role"];
          updated_at?: string;
        };
        Relationships: [];
      };
      rate_limits: {
        Row: {
          hits: number;
          key: string;
          window_start: string;
        };
        ComputedFields: never;
        Insert: {
          hits?: number;
          key: string;
          window_start?: string;
        };
        Update: {
          hits?: number;
          key?: string;
          window_start?: string;
        };
        Relationships: [];
      };
      ref_age_groups: {
        Row: {
          active: boolean;
          key: string;
          label: string;
          sort_order: number;
          under_age: number | null;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          key: string;
          label: string;
          sort_order?: number;
          under_age?: number | null;
        };
        Update: {
          active?: boolean;
          key?: string;
          label?: string;
          sort_order?: number;
          under_age?: number | null;
        };
        Relationships: [];
      };
      ref_formats: {
        Row: {
          active: boolean;
          key: string;
          label: string;
          players_per_side: number | null;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          key: string;
          label: string;
          players_per_side?: number | null;
          sort_order?: number;
        };
        Update: {
          active?: boolean;
          key?: string;
          label?: string;
          players_per_side?: number | null;
          sort_order?: number;
        };
        Relationships: [];
      };
      ref_gender_categories: {
        Row: {
          active: boolean;
          allowed_genders: string[];
          key: string;
          label: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          allowed_genders: string[];
          key: string;
          label: string;
          sort_order?: number;
        };
        Update: {
          active?: boolean;
          allowed_genders?: string[];
          key?: string;
          label?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      ref_stage_types: {
        Row: {
          active: boolean;
          key: string;
          label: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          key: string;
          label: string;
          sort_order?: number;
        };
        Update: {
          active?: boolean;
          key?: string;
          label?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      ref_structure_templates: {
        Row: {
          active: boolean;
          description: string | null;
          key: string;
          label: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          description?: string | null;
          key: string;
          label: string;
          sort_order?: number;
        };
        Update: {
          active?: boolean;
          description?: string | null;
          key?: string;
          label?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      ref_tiebreakers: {
        Row: {
          active: boolean;
          key: string;
          label: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          key: string;
          label: string;
          sort_order?: number;
        };
        Update: {
          active?: boolean;
          key?: string;
          label?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      results: {
        Row: {
          away_score: number;
          created_at: string;
          fixture_id: string;
          home_score: number;
          id: string;
          rejection_reason: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          submitted_at: string;
          submitted_by: string | null;
          updated_at: string;
          verification_status: Database["public"]["Enums"]["verification_status"];
        };
        ComputedFields: never;
        Insert: {
          away_score: number;
          created_at?: string;
          fixture_id: string;
          home_score: number;
          id?: string;
          rejection_reason?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          submitted_at?: string;
          submitted_by?: string | null;
          updated_at?: string;
          verification_status?: Database["public"]["Enums"]["verification_status"];
        };
        Update: {
          away_score?: number;
          created_at?: string;
          fixture_id?: string;
          home_score?: number;
          id?: string;
          rejection_reason?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          submitted_at?: string;
          submitted_by?: string | null;
          updated_at?: string;
          verification_status?: Database["public"]["Enums"]["verification_status"];
        };
        Relationships: [
          {
            foreignKeyName: "results_fixture_id_fkey";
            columns: ["fixture_id"];
            isOneToOne: true;
            referencedRelation: "fixtures";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "results_fixture_id_fkey";
            columns: ["fixture_id"];
            isOneToOne: true;
            referencedRelation: "tournament_bracket";
            referencedColumns: ["fixture_id"];
          },
        ];
      };
      team_members: {
        Row: {
          added_by: string | null;
          athlete_id: string;
          created_at: string;
          id: string;
          joined_at: string;
          left_at: string | null;
          status: string;
          team_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          added_by?: string | null;
          athlete_id: string;
          created_at?: string;
          id?: string;
          joined_at?: string;
          left_at?: string | null;
          status?: string;
          team_id: string;
          updated_at?: string;
        };
        Update: {
          added_by?: string | null;
          athlete_id?: string;
          created_at?: string;
          id?: string;
          joined_at?: string;
          left_at?: string | null;
          status?: string;
          team_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "team_members_athlete_id_fkey";
            columns: ["athlete_id"];
            isOneToOne: false;
            referencedRelation: "athletes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "team_members_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
        ];
      };
      teams: {
        Row: {
          accent_color: string | null;
          bio: string | null;
          claimed_at: string | null;
          country: string | null;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          founded_year: number | null;
          head_coach_name: string | null;
          home_city: string | null;
          home_ground: string | null;
          id: string;
          logo_url: string | null;
          name: string;
          primary_color: string | null;
          roster_capacity: number | null;
          short_name: string | null;
          slogan: string | null;
          slug: string;
          social_links: NonNullable<Json>;
          updated_at: string;
          verified: boolean;
        };
        ComputedFields: never;
        Insert: {
          accent_color?: string | null;
          bio?: string | null;
          claimed_at?: string | null;
          country?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          founded_year?: number | null;
          head_coach_name?: string | null;
          home_city?: string | null;
          home_ground?: string | null;
          id?: string;
          logo_url?: string | null;
          name: string;
          primary_color?: string | null;
          roster_capacity?: number | null;
          short_name?: string | null;
          slogan?: string | null;
          slug: string;
          social_links?: NonNullable<Json>;
          updated_at?: string;
          verified?: boolean;
        };
        Update: {
          accent_color?: string | null;
          bio?: string | null;
          claimed_at?: string | null;
          country?: string | null;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          founded_year?: number | null;
          head_coach_name?: string | null;
          home_city?: string | null;
          home_ground?: string | null;
          id?: string;
          logo_url?: string | null;
          name?: string;
          primary_color?: string | null;
          roster_capacity?: number | null;
          short_name?: string | null;
          slogan?: string | null;
          slug?: string;
          social_links?: NonNullable<Json>;
          updated_at?: string;
          verified?: boolean;
        };
        Relationships: [];
      };
      tournament_join_codes: {
        Row: {
          code: string;
          created_at: string;
          created_by: string | null;
          tournament_id: string;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          created_at?: string;
          created_by?: string | null;
          tournament_id: string;
        };
        Update: {
          code?: string;
          created_at?: string;
          created_by?: string | null;
          tournament_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tournament_join_codes_tournament_id_fkey";
            columns: ["tournament_id"];
            isOneToOne: true;
            referencedRelation: "tournaments";
            referencedColumns: ["id"];
          },
        ];
      };
      tournament_registrations: {
        Row: {
          created_at: string;
          id: string;
          rejection_reason: string | null;
          requested_by: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          roster_unlocked: boolean;
          status: Database["public"]["Enums"]["registration_status"];
          team_id: string;
          tournament_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          rejection_reason?: string | null;
          requested_by?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          roster_unlocked?: boolean;
          status?: Database["public"]["Enums"]["registration_status"];
          team_id: string;
          tournament_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          rejection_reason?: string | null;
          requested_by?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          roster_unlocked?: boolean;
          status?: Database["public"]["Enums"]["registration_status"];
          team_id?: string;
          tournament_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tournament_registrations_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tournament_registrations_tournament_id_fkey";
            columns: ["tournament_id"];
            isOneToOne: false;
            referencedRelation: "tournaments";
            referencedColumns: ["id"];
          },
        ];
      };
      tournament_roster_entries: {
        Row: {
          athlete_id: string;
          created_at: string;
          id: string;
          jersey_number: number;
          position: string;
          registration_id: string;
          rejection_reason: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          status: Database["public"]["Enums"]["roster_entry_status"];
          submitted_by: string | null;
          team_id: string;
          tournament_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          athlete_id: string;
          created_at?: string;
          id?: string;
          jersey_number: number;
          position: string;
          registration_id: string;
          rejection_reason?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: Database["public"]["Enums"]["roster_entry_status"];
          submitted_by?: string | null;
          team_id: string;
          tournament_id: string;
          updated_at?: string;
        };
        Update: {
          athlete_id?: string;
          created_at?: string;
          id?: string;
          jersey_number?: number;
          position?: string;
          registration_id?: string;
          rejection_reason?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: Database["public"]["Enums"]["roster_entry_status"];
          submitted_by?: string | null;
          team_id?: string;
          tournament_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tournament_roster_entries_athlete_id_fkey";
            columns: ["athlete_id"];
            isOneToOne: false;
            referencedRelation: "athletes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tournament_roster_entries_registration_id_tournament_id_te_fkey";
            columns: ["registration_id", "tournament_id", "team_id"];
            isOneToOne: false;
            referencedRelation: "tournament_registrations";
            referencedColumns: ["id", "tournament_id", "team_id"];
          },
        ];
      };
      tournament_stage_teams: {
        Row: {
          created_at: string;
          group_label: string | null;
          seed: number | null;
          stage_id: string;
          team_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          group_label?: string | null;
          seed?: number | null;
          stage_id: string;
          team_id: string;
        };
        Update: {
          created_at?: string;
          group_label?: string | null;
          seed?: number | null;
          stage_id?: string;
          team_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tournament_stage_teams_stage_id_fkey";
            columns: ["stage_id"];
            isOneToOne: false;
            referencedRelation: "tournament_stages";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tournament_stage_teams_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
        ];
      };
      tournament_stages: {
        Row: {
          config: NonNullable<Json>;
          created_at: string;
          id: string;
          name: string;
          sequence_order: number;
          stage_type: string;
          tournament_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          config?: NonNullable<Json>;
          created_at?: string;
          id?: string;
          name: string;
          sequence_order: number;
          stage_type: string;
          tournament_id: string;
          updated_at?: string;
        };
        Update: {
          config?: NonNullable<Json>;
          created_at?: string;
          id?: string;
          name?: string;
          sequence_order?: number;
          stage_type?: string;
          tournament_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tournament_stages_stage_type_fkey";
            columns: ["stage_type"];
            isOneToOne: false;
            referencedRelation: "ref_stage_types";
            referencedColumns: ["key"];
          },
          {
            foreignKeyName: "tournament_stages_tournament_id_fkey";
            columns: ["tournament_id"];
            isOneToOne: false;
            referencedRelation: "tournaments";
            referencedColumns: ["id"];
          },
        ];
      };
      tournaments: {
        Row: {
          age_group: string;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          description: string | null;
          end_date: string | null;
          format: string;
          gender_category: string;
          id: string;
          is_one_day: boolean | null;
          league_id: string;
          logo_url: string | null;
          max_teams: number | null;
          name: string;
          points_draw: number;
          points_loss: number;
          points_win: number;
          roster_limit: number | null;
          season: string;
          slug: string;
          start_date: string;
          status: Database["public"]["Enums"]["tournament_status"];
          structure_template: string;
          updated_at: string;
          visibility: string;
        };
        ComputedFields: never;
        Insert: {
          age_group?: string;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          description?: string | null;
          end_date?: string | null;
          format: string;
          gender_category: string;
          id?: string;
          is_one_day?: never;
          league_id: string;
          logo_url?: string | null;
          max_teams?: number | null;
          name: string;
          points_draw?: number;
          points_loss?: number;
          points_win?: number;
          roster_limit?: number | null;
          season: string;
          slug: string;
          start_date: string;
          status?: Database["public"]["Enums"]["tournament_status"];
          structure_template?: string;
          updated_at?: string;
          visibility?: string;
        };
        Update: {
          age_group?: string;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          description?: string | null;
          end_date?: string | null;
          format?: string;
          gender_category?: string;
          id?: string;
          is_one_day?: never;
          league_id?: string;
          logo_url?: string | null;
          max_teams?: number | null;
          name?: string;
          points_draw?: number;
          points_loss?: number;
          points_win?: number;
          roster_limit?: number | null;
          season?: string;
          slug?: string;
          start_date?: string;
          status?: Database["public"]["Enums"]["tournament_status"];
          structure_template?: string;
          updated_at?: string;
          visibility?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tournaments_age_group_fkey";
            columns: ["age_group"];
            isOneToOne: false;
            referencedRelation: "ref_age_groups";
            referencedColumns: ["key"];
          },
          {
            foreignKeyName: "tournaments_format_fkey";
            columns: ["format"];
            isOneToOne: false;
            referencedRelation: "ref_formats";
            referencedColumns: ["key"];
          },
          {
            foreignKeyName: "tournaments_gender_category_fkey";
            columns: ["gender_category"];
            isOneToOne: false;
            referencedRelation: "ref_gender_categories";
            referencedColumns: ["key"];
          },
          {
            foreignKeyName: "tournaments_league_id_fkey";
            columns: ["league_id"];
            isOneToOne: false;
            referencedRelation: "leagues";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tournaments_structure_template_fkey";
            columns: ["structure_template"];
            isOneToOne: false;
            referencedRelation: "ref_structure_templates";
            referencedColumns: ["key"];
          },
        ];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          league_id: string | null;
          organization_id: string | null;
          role: Database["public"]["Enums"]["app_role"];
          team_id: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          league_id?: string | null;
          organization_id?: string | null;
          role: Database["public"]["Enums"]["app_role"];
          team_id?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          league_id?: string | null;
          organization_id?: string | null;
          role?: Database["public"]["Enums"]["app_role"];
          team_id?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_roles_league_id_fkey";
            columns: ["league_id"];
            isOneToOne: false;
            referencedRelation: "leagues";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_roles_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_roles_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      fixture_team_results: {
        Row: {
          fixture_id: string | null;
          opponent_id: string | null;
          points_against: number | null;
          points_for: number | null;
          stage_id: string | null;
          table_points: number | null;
          team_id: string | null;
          tournament_id: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      official_athlete_game_stats: {
        Row: {
          athlete_id: string | null;
          catches: number | null;
          created_at: string | null;
          drops: number | null;
          fixture_id: string | null;
          flags_pulled: number | null;
          id: string | null;
          Int_caught: number | null;
          Int_returned: number | null;
          Int_thrown: number | null;
          interceptions: number | null;
          participation_status: string | null;
          pass_1PAT: number | null;
          pass_2PAT: number | null;
          pass_attempts: number | null;
          pass_breakups: number | null;
          pass_completions: number | null;
          passing_touchdowns: number | null;
          passing_yards: number | null;
          pat_interception_returns: number | null;
          rec_yards: number | null;
          receiving_1PATs: number | null;
          receiving_2PATs: number | null;
          receiving_touchdowns: number | null;
          receptions: number | null;
          rejection_reason: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          rush_attempts: number | null;
          rushing_1PATs: number | null;
          rushing_2PATs: number | null;
          rushing_touchdowns: number | null;
          rushing_yards: number | null;
          Sacks: number | null;
          safeties: number | null;
          season: string | null;
          submission_id: string | null;
          submitted_at: string | null;
          submitted_by: string | null;
          targets: number | null;
          team_id: string | null;
          touchdowns: number | null;
          tournament_id: string | null;
          updated_at: string | null;
          verification_status:
            | Database["public"]["Enums"]["verification_status"]
            | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: "athlete_game_stats_athlete_id_fkey";
            columns: ["athlete_id"];
            isOneToOne: false;
            referencedRelation: "athletes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "athlete_game_stats_fixture_id_fkey";
            columns: ["fixture_id"];
            isOneToOne: false;
            referencedRelation: "fixtures";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "athlete_game_stats_fixture_id_fkey";
            columns: ["fixture_id"];
            isOneToOne: false;
            referencedRelation: "tournament_bracket";
            referencedColumns: ["fixture_id"];
          },
          {
            foreignKeyName: "athlete_game_stats_submission_id_fkey";
            columns: ["submission_id"];
            isOneToOne: false;
            referencedRelation: "fixture_stat_submissions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "athlete_game_stats_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fixtures_tournament_id_fkey";
            columns: ["tournament_id"];
            isOneToOne: false;
            referencedRelation: "tournaments";
            referencedColumns: ["id"];
          },
        ];
      };
      tournament_bracket: {
        Row: {
          away_logo_url: string | null;
          away_score: number | null;
          away_team_id: string | null;
          away_team_name: string | null;
          away_team_slug: string | null;
          fixture_id: string | null;
          home_logo_url: string | null;
          home_score: number | null;
          home_team_id: string | null;
          home_team_name: string | null;
          home_team_slug: string | null;
          match_no: number | null;
          round: number | null;
          scheduled_at: string | null;
          stage_id: string | null;
          status: string | null;
          tournament_id: string | null;
          winner_team_id: string | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: "fixtures_away_team_id_fkey";
            columns: ["away_team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fixtures_home_team_id_fkey";
            columns: ["home_team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fixtures_stage_matches_tournament";
            columns: ["stage_id", "tournament_id"];
            isOneToOne: false;
            referencedRelation: "tournament_stages";
            referencedColumns: ["id", "tournament_id"];
          },
          {
            foreignKeyName: "fixtures_tournament_id_fkey";
            columns: ["tournament_id"];
            isOneToOne: false;
            referencedRelation: "tournaments";
            referencedColumns: ["id"];
          },
        ];
      };
      tournament_standings: {
        Row: {
          draws: number | null;
          games_played: number | null;
          group_label: string | null;
          logo_url: string | null;
          losses: number | null;
          point_differential: number | null;
          points_against: number | null;
          points_for: number | null;
          stage_id: string | null;
          standings_points: number | null;
          team_id: string | null;
          team_name: string | null;
          team_slug: string | null;
          tournament_id: string | null;
          wins: number | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
    };
    Functions: {
      _accept_invitation: { Args: { p_id: string }; Returns: Json };
      _assert_tiebreakers: { Args: { p_tb: string[] }; Returns: undefined };
      _audit: {
        Args: {
          p_action: string;
          p_entity_id: string;
          p_entity_type: string;
          p_metadata?: Json;
        };
        Returns: undefined;
      };
      _default_stage_config: { Args: { p_stage_type: string }; Returns: Json };
      _insert_knockout_round: {
        Args: {
          p_round: number;
          p_stage_id: string;
          p_start: string;
          p_teams: string[];
        };
        Returns: number;
      };
      _insert_round_robin: {
        Args: {
          p_days: number;
          p_legs: number;
          p_match_offset: number;
          p_stage_id: string;
          p_start: string;
          p_teams: string[];
        };
        Returns: number;
      };
      _invite_email_conflict: {
        Args: { p_athlete_id: string; p_email: string };
        Returns: string;
      };
      _is_any_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      _next_pow2: { Args: { n: number }; Returns: number };
      _normalize_game_stat_values: { Args: { p_values: Json }; Returns: Json };
      _promote_approved_stat_revision: {
        Args: { p_reviewer_id: string; p_revision_id: string };
        Returns: undefined;
      };
      _refresh_approved_fixture_score: {
        Args: { p_fixture_id: string };
        Returns: undefined;
      };
      _roster_editable: {
        Args: { p_registration_id: string };
        Returns: boolean;
      };
      _roster_flags: {
        Args: { p_athlete_id: string; p_tournament_id: string };
        Returns: string[];
      };
      accept_invitation: { Args: { p_invitation_id: string }; Returns: Json };
      accept_invitation_by_token: {
        Args: { p_token_hash: string };
        Returns: Json;
      };
      accept_tournament_invitation: {
        Args: { p_registration_id: string };
        Returns: undefined;
      };
      accept_unflagged_roster_entries: {
        Args: { p_registration_id: string };
        Returns: number;
      };
      add_team_member: {
        Args: { p_athlete_id: string; p_team_id: string };
        Returns: undefined;
      };
      admin_athlete_stats: { Args: Record<PropertyKey, never>; Returns: Json };
      admin_list_athletes: {
        Args: {
          p_limit?: number;
          p_offset?: number;
          p_position?: string;
          p_q?: string;
          p_status?: string;
        };
        Returns: {
          can_manage: boolean;
          claimed: boolean;
          full_name: string;
          home_city: string;
          id: string;
          invite_email: string;
          invite_expires_at: string;
          invite_status: string;
          jersey_number: number;
          photo_url: string;
          primary_position: string;
          secondary_positions: string[];
          slug: string;
          team_name: string;
          total_count: number;
          verified: boolean;
        }[];
      };
      admin_list_fixtures: {
        Args: {
          p_limit?: number;
          p_offset?: number;
          p_q?: string;
          p_status?: string;
          p_team_id?: string;
          p_tournament_id?: string;
        };
        Returns: {
          away_logo_url: string;
          away_score: number;
          away_team_id: string;
          away_team_name: string;
          can_review: boolean;
          home_logo_url: string;
          home_score: number;
          home_team_id: string;
          home_team_name: string;
          id: string;
          open_disputes: number;
          result_status: string;
          scheduled_at: string;
          status: string;
          total_count: number;
          tournament_id: string;
          tournament_name: string;
          venue: string;
          voided: boolean;
        }[];
      };
      admin_list_leagues: {
        Args: {
          p_limit?: number;
          p_offset?: number;
          p_q?: string;
          p_status?: string;
        };
        Returns: {
          admin_count: number;
          can_manage: boolean;
          claimed: boolean;
          country: string;
          deleted: boolean;
          id: string;
          logo_url: string;
          name: string;
          organization_name: string;
          orphaned: boolean;
          region: string;
          short_code: string;
          slug: string;
          total_count: number;
          verified: boolean;
        }[];
      };
      admin_list_teams: {
        Args: {
          p_limit?: number;
          p_offset?: number;
          p_q?: string;
          p_status?: string;
        };
        Returns: {
          admin_count: number;
          can_manage: boolean;
          claimed: boolean;
          country: string;
          deleted: boolean;
          home_city: string;
          id: string;
          logo_url: string;
          name: string;
          orphaned: boolean;
          slug: string;
          total_count: number;
        }[];
      };
      admin_list_tournaments: {
        Args: {
          p_league_id?: string;
          p_limit?: number;
          p_offset?: number;
          p_q?: string;
          p_status?: string;
        };
        Returns: {
          age_group: string;
          approved_teams: number;
          can_manage: boolean;
          deleted: boolean;
          end_date: string;
          format: string;
          gender_category: string;
          id: string;
          is_one_day: boolean;
          league_id: string;
          league_name: string;
          logo_url: string;
          max_teams: number;
          name: string;
          pending_teams: number;
          season: string;
          slug: string;
          start_date: string;
          status: string;
          total_count: number;
        }[];
      };
      advance_stage: {
        Args: { p_stage_id: string; p_team_ids: string[] };
        Returns: undefined;
      };
      approve_pending_player_stat_lines: {
        Args: { p_submission_id: string };
        Returns: Json;
      };
      approve_player_stat_line: {
        Args: { p_revision_id: string };
        Returns: Json;
      };
      assert_valid_slug: { Args: { p_slug: string }; Returns: undefined };
      assign_stage_teams: {
        Args: { p_assignments: Json; p_stage_id: string };
        Returns: undefined;
      };
      athlete_admin_duplicate_exists: {
        Args: { p_dob: string; p_name: string };
        Returns: boolean;
      };
      athlete_duplicate_exists: {
        Args: { p_dob: string; p_name: string };
        Returns: boolean;
      };
      athlete_in_admin_scope: {
        Args: { _athlete_id: string };
        Returns: boolean;
      };
      athlete_roster_entries: {
        Args: { p_athlete_id: string };
        Returns: {
          jersey_number: number;
          league_name: string;
          position: string;
          season: string;
          start_date: string;
          status: string;
          team_id: string;
          team_name: string;
          tournament_id: string;
          tournament_name: string;
          tournament_slug: string;
        }[];
      };
      athlete_team_memberships: {
        Args: { p_athlete_id: string };
        Returns: {
          joined_at: string;
          left_at: string;
          status: string;
          team_id: string;
          team_name: string;
          team_slug: string;
        }[];
      };
      begin_fixture_stats_submission: {
        Args: { p_fixture_id: string };
        Returns: string;
      };
      can_access_athlete_private: {
        Args: { p_athlete_id: string };
        Returns: boolean;
      };
      can_edit_athlete_profile: {
        Args: { _athlete_id: string };
        Returns: boolean;
      };
      can_manage_league: { Args: { _league_id: string }; Returns: boolean };
      can_manage_organization: {
        Args: { _organization_id: string };
        Returns: boolean;
      };
      can_manage_team: { Args: { _team_id: string }; Returns: boolean };
      can_manage_tournament: {
        Args: { _tournament_id: string };
        Returns: boolean;
      };
      can_review_fixture: { Args: { _fixture_id: string }; Returns: boolean };
      can_submit_for_fixture: {
        Args: { _fixture_id: string };
        Returns: boolean;
      };
      can_view_athlete_contact: {
        Args: { _athlete_id: string };
        Returns: boolean;
      };
      can_view_tournament: {
        Args: { p_tournament_id: string };
        Returns: boolean;
      };
      check_rate_limit: {
        Args: { p_key: string; p_limit: number; p_window_seconds: number };
        Returns: boolean;
      };
      correct_result: {
        Args: {
          p_away_score: number;
          p_fixture_id: string;
          p_home_score: number;
          p_reason: string;
        };
        Returns: undefined;
      };
      create_athlete_invitation: {
        Args: {
          p_athlete_id: string;
          p_email: string;
          p_expires_at: string;
          p_token_hash: string;
        };
        Returns: string;
      };
      create_entity_invitation: {
        Args: {
          p_email: string;
          p_entity_id: string;
          p_expires_at: string;
          p_token_hash: string;
          p_type: Database["public"]["Enums"]["invitation_type"];
        };
        Returns: string;
      };
      create_fixture: {
        Args: {
          p_away_team_id: string;
          p_home_team_id: string;
          p_pitch?: string;
          p_referee_name?: string;
          p_scheduled_at: string;
          p_stage_id?: string;
          p_tournament_id: string;
          p_venue?: string;
        };
        Returns: string;
      };
      create_league: {
        Args: {
          p_country?: string;
          p_logo_url?: string;
          p_name: string;
          p_region?: string;
          p_slug: string;
        };
        Returns: string;
      };
      create_league_admin_invitation: {
        Args: {
          p_email: string;
          p_expires_at: string;
          p_league_id: string;
          p_token_hash: string;
        };
        Returns: string;
      };
      create_league_shell: {
        Args: {
          p_country?: string;
          p_name: string;
          p_region?: string;
          p_slug: string;
        };
        Returns: string;
      };
      create_organization: {
        Args: {
          p_country?: string;
          p_description?: string;
          p_logo_url?: string;
          p_name: string;
          p_slug: string;
        };
        Returns: string;
      };
      create_team: {
        Args: {
          p_country?: string;
          p_home_city?: string;
          p_logo_url?: string;
          p_name: string;
          p_slug: string;
        };
        Returns: string;
      };
      create_team_admin_invitation: {
        Args: {
          p_email: string;
          p_expires_at: string;
          p_team_id: string;
          p_token_hash: string;
        };
        Returns: string;
      };
      create_team_join_invitation: {
        Args: {
          p_athlete_id: string;
          p_expires_at: string;
          p_team_id: string;
          p_token_hash: string;
        };
        Returns: string;
      };
      create_team_shell: {
        Args: {
          p_country?: string;
          p_home_city?: string;
          p_name: string;
          p_slug: string;
        };
        Returns: string;
      };
      create_tournament: {
        Args: {
          p_age_group: string;
          p_description?: string;
          p_end_date: string;
          p_format: string;
          p_gender_category: string;
          p_league_id: string;
          p_max_teams?: number;
          p_name: string;
          p_roster_limit?: number;
          p_season: string;
          p_slug: string;
          p_start_date: string;
        };
        Returns: string;
      };
      create_tournament_with_structure: {
        Args: {
          p_advance_per_group?: number;
          p_age_group: string;
          p_description?: string;
          p_end_date?: string;
          p_format: string;
          p_gender_category: string;
          p_groups?: number;
          p_league_id: string;
          p_legs?: number;
          p_logo_url?: string;
          p_max_teams?: number;
          p_name: string;
          p_roster_limit?: number;
          p_season: string;
          p_slug: string;
          p_start_date: string;
          p_template: string;
          p_tiebreakers?: string[];
          p_visibility?: string;
        };
        Returns: string;
      };
      delete_fixture: { Args: { p_fixture_id: string }; Returns: undefined };
      delete_my_athlete_profile: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      delete_team_roster: {
        Args: { p_registration_id: string };
        Returns: undefined;
      };
      delete_unclaimed_athlete: {
        Args: { p_athlete_id: string };
        Returns: undefined;
      };
      disable_tournament_join_code: {
        Args: { p_tournament_id: string };
        Returns: undefined;
      };
      fixture_audit: {
        Args: { p_fixture_id: string };
        Returns: {
          action: string;
          actor_name: string;
          created_at: string;
          metadata: Json;
        }[];
      };
      fixture_stats_warnings: {
        Args: { p_submission_id: string };
        Returns: Json;
      };
      generate_next_round: {
        Args: { p_stage_id: string; p_start: string };
        Returns: number;
      };
      generate_stage_fixtures: {
        Args: { p_days_between?: number; p_stage_id: string; p_start: string };
        Returns: number;
      };
      get_athlete_invitation: {
        Args: { p_athlete_id: string };
        Returns: {
          email: string;
          expires_at: string;
          id: string;
          sent_at: string;
          status: string;
        }[];
      };
      get_league_passport_summary: {
        Args: { p_league_id: string };
        Returns: {
          commissioner_name: string;
          competition_level: string;
          country: string;
          format: string;
          id: string;
          logo_url: string;
          matches_played: number;
          name: string;
          region: string;
          rulebook: string;
          short_code: string;
          slug: string;
          social_links: Json;
          teams_count: number;
          total_fixtures: number;
          tournaments_count: number;
          verified: boolean;
          verified_athletes_pct: number;
        }[];
      };
      has_role: {
        Args: {
          _league_id?: string;
          _organization_id?: string;
          _role: Database["public"]["Enums"]["app_role"];
          _team_id?: string;
        };
        Returns: boolean;
      };
      internal_stats_leaderboard: {
        Args: {
          p_limit?: number;
          p_metric: string;
          p_scope_id: string;
          p_scope_type: string;
          p_season?: string;
          p_tournament_id?: string;
        };
        Returns: {
          athlete_id: string;
          full_name: string;
          metric: string;
          metric_value: number;
          rank: number;
        }[];
      };
      invitation_recipient: {
        Args: { p_invitation_id: string };
        Returns: string;
      };
      invite_email_conflict: {
        Args: { p_athlete_id?: string; p_email: string };
        Returns: string;
      };
      invite_email_has_account: { Args: { p_email: string }; Returns: boolean };
      invite_signup_details: { Args: { p_token_hash: string }; Returns: Json };
      invite_team_to_tournament: {
        Args: { p_team_id: string; p_tournament_id: string };
        Returns: string;
      };
      is_athlete_stat_excluded: {
        Args: { p_athlete_id: string; p_fixture_id: string };
        Returns: boolean;
      };
      is_platform_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_valid_social_links: { Args: { p: Json }; Returns: boolean };
      is_valid_team_social_links: { Args: { p: Json }; Returns: boolean };
      league_admins: {
        Args: { p_league_id: string };
        Returns: {
          added_at: string;
          email: string;
          full_name: string;
          user_id: string;
        }[];
      };
      league_has_verified_results: {
        Args: { p_league_id: string };
        Returns: boolean;
      };
      league_pending_invitations: {
        Args: { p_league_id: string };
        Returns: {
          email: string;
          expired: boolean;
          expires_at: string;
          id: string;
          invite_type: Database["public"]["Enums"]["invitation_type"];
          sent_at: string;
        }[];
      };
      lookup_tournament_by_code: {
        Args: { p_code: string };
        Returns: {
          format: string;
          league_name: string;
          name: string;
          season: string;
          tournament_id: string;
        }[];
      };
      my_pending_invitations: {
        Args: Record<PropertyKey, never>;
        Returns: {
          expired: boolean;
          expires_at: string;
          id: string;
          invited_by_name: string;
          label: string;
          sent_at: string;
          type: Database["public"]["Enums"]["invitation_type"];
        }[];
      };
      my_team_memberships: {
        Args: Record<PropertyKey, never>;
        Returns: {
          athlete_id: string;
          joined_at: string;
          logo_url: string;
          team_id: string;
          team_name: string;
          team_slug: string;
        }[];
      };
      official_stats_leaderboard: {
        Args: {
          p_limit?: number;
          p_metric: string;
          p_season?: string;
          p_tournament_id?: string;
        };
        Returns: {
          athlete_id: string;
          full_name: string;
          metric: string;
          metric_value: number;
          rank: number;
        }[];
      };
      preview_invitation: { Args: { p_token_hash: string }; Returns: Json };
      public_list_athletes: {
        Args: {
          p_limit?: number;
          p_offset?: number;
          p_position?: string;
          p_q?: string;
          p_sort?: string;
          p_verified_only?: boolean;
        };
        Returns: {
          bio: string;
          caps: number;
          contact_visibility: string;
          created_at: string;
          date_of_birth: string;
          dominant_hand: string;
          full_name: string;
          gender: string;
          height_cm: number;
          home_city: string;
          id: string;
          jersey_number: number;
          nationality: string;
          photo_url: string;
          preferred_jersey_number: number;
          primary_position: string;
          secondary_positions: string[];
          slug: string;
          social_links: Json;
          started_playing_year: number;
          team_name: string;
          total_count: number;
          touchdowns: number;
          updated_at: string;
          verified: boolean;
          visibility: string;
          weight_kg: number;
        }[];
      };
      public_list_teams: {
        Args: {
          p_country?: string;
          p_limit?: number;
          p_offset?: number;
          p_q?: string;
          p_sort?: string;
          p_verified_only?: boolean;
        };
        Returns: {
          accent_color: string;
          active_roster_count: number;
          bio: string;
          country: string;
          created_at: string;
          founded_year: number;
          head_coach_name: string;
          home_city: string;
          home_ground: string;
          id: string;
          leagues_count: number;
          logo_url: string;
          name: string;
          primary_color: string;
          short_name: string;
          slogan: string;
          slug: string;
          social_links: Json;
          total_count: number;
          tournaments_played: number;
          updated_at: string;
          verified: boolean;
        }[];
      };
      public_tournament_roster: {
        Args: { p_team_id?: string; p_tournament_id: string };
        Returns: {
          athlete_slug: string;
          display_name: string;
          jersey_number: number;
          masked: boolean;
          photo_url: string;
          position: string;
          team_id: string;
          team_logo_url: string;
          team_name: string;
          team_slug: string;
        }[];
      };
      raise_dispute: {
        Args: { p_fixture_id: string; p_reason: string; p_team_id: string };
        Returns: string;
      };
      reject_player_stat_line: {
        Args: { p_reason?: string; p_revision_id: string };
        Returns: Json;
      };
      release_my_athlete_profile: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      remove_league_admin: {
        Args: { p_league_id: string; p_user_id: string };
        Returns: undefined;
      };
      remove_team_admin: {
        Args: { p_team_id: string; p_user_id: string };
        Returns: undefined;
      };
      remove_team_member: {
        Args: { p_athlete_id: string; p_team_id: string };
        Returns: undefined;
      };
      request_registration_with_code: {
        Args: { p_code: string; p_team_id: string };
        Returns: string;
      };
      request_tournament_registration: {
        Args: { p_team_id: string; p_tournament_id: string };
        Returns: string;
      };
      resolve_dispute: {
        Args: { p_dispute_id: string; p_note?: string; p_upheld: boolean };
        Returns: undefined;
      };
      restore_fixture: { Args: { p_fixture_id: string }; Returns: undefined };
      restore_league: { Args: { p_league_id: string }; Returns: undefined };
      restore_team: { Args: { p_team_id: string }; Returns: undefined };
      restore_tournament: {
        Args: { p_tournament_id: string };
        Returns: undefined;
      };
      reverse_result: {
        Args: { p_fixture_id: string; p_reason: string };
        Returns: undefined;
      };
      review_athlete_game_stat_revision: {
        Args: { p_approve: boolean; p_reason?: string; p_revision_id: string };
        Returns: undefined;
      };
      review_roster_entry: {
        Args: { p_accept: boolean; p_entry_id: string; p_reason?: string };
        Returns: undefined;
      };
      review_tournament_registration: {
        Args: {
          p_approve: boolean;
          p_reason?: string;
          p_registration_id: string;
        };
        Returns: undefined;
      };
      revoke_invitation: {
        Args: { p_invitation_id: string };
        Returns: undefined;
      };
      revoke_league_invitation: {
        Args: { p_invitation_id: string };
        Returns: undefined;
      };
      revoke_team_invitation: {
        Args: { p_invitation_id: string };
        Returns: undefined;
      };
      rotate_tournament_join_code: {
        Args: { p_tournament_id: string };
        Returns: string;
      };
      save_athlete_game_stat_draft: {
        Args: {
          p_participation_status: string;
          p_stat_line_id: string;
          p_stat_values: Json;
        };
        Returns: string;
      };
      set_athlete_game_stat_exclusion: {
        Args: {
          p_athlete_id: string;
          p_excluded: boolean;
          p_fixture_id: string;
          p_reason: string;
        };
        Returns: undefined;
      };
      set_fixture_status: {
        Args: {
          p_fixture_id: string;
          p_status: Database["public"]["Enums"]["fixture_status"];
        };
        Returns: undefined;
      };
      set_league_organization: {
        Args: { p_league_id: string; p_organization_id: string };
        Returns: undefined;
      };
      set_league_verified: {
        Args: { p_league_id: string; p_verified: boolean };
        Returns: undefined;
      };
      set_roster_unlocked: {
        Args: { p_registration_id: string; p_unlocked: boolean };
        Returns: undefined;
      };
      set_stage_tiebreakers: {
        Args: { p_stage_id: string; p_tiebreakers: string[] };
        Returns: undefined;
      };
      set_tournament_status: {
        Args: {
          p_status: Database["public"]["Enums"]["tournament_status"];
          p_tournament_id: string;
        };
        Returns: undefined;
      };
      set_tournament_structure: {
        Args: {
          p_advance_per_group?: number;
          p_groups?: number;
          p_legs?: number;
          p_template: string;
          p_tiebreakers?: string[];
          p_tournament_id: string;
        };
        Returns: undefined;
      };
      set_tournament_visibility: {
        Args: { p_tournament_id: string; p_visibility: string };
        Returns: undefined;
      };
      show_limit: { Args: Record<PropertyKey, never>; Returns: number };
      show_trgm: { Args: { "": string }; Returns: string[] };
      soft_delete_league: { Args: { p_league_id: string }; Returns: undefined };
      soft_delete_my_account: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      soft_delete_team: { Args: { p_team_id: string }; Returns: undefined };
      soft_delete_tournament: {
        Args: { p_tournament_id: string };
        Returns: undefined;
      };
      stats_verification_queue: {
        Args: { p_limit?: number; p_offset?: number };
        Returns: {
          away_team_name: string;
          fixture_id: string;
          home_team_name: string;
          league_name: string;
          pending_stat_lines: number;
          scheduled_at: string;
          submission_id: string;
          submitted_at: string;
          total_count: number;
          tournament_id: string;
          tournament_name: string;
        }[];
      };
      submit_athlete_game_stat_revision: {
        Args: {
          p_participation_status: string;
          p_stat_line_id: string;
          p_stat_values: Json;
        };
        Returns: string;
      };
      submit_fixture_stats: {
        Args: {
          p_away_unattributed_safeties?: number;
          p_home_unattributed_safeties?: number;
          p_lines: Json;
          p_submission_id: string;
        };
        Returns: undefined;
      };
      submit_fixture_stats_drafts: {
        Args: {
          p_away_unattributed_safeties?: number;
          p_home_unattributed_safeties?: number;
          p_submission_id: string;
        };
        Returns: number;
      };
      submit_result: {
        Args: {
          p_away_score: number;
          p_fixture_id: string;
          p_home_score: number;
        };
        Returns: undefined;
      };
      submit_roster_entry: {
        Args: {
          p_athlete_id: string;
          p_jersey: number;
          p_position: string;
          p_registration_id: string;
        };
        Returns: string;
      };
      team_admins: {
        Args: { p_team_id: string };
        Returns: {
          added_at: string;
          email: string;
          full_name: string;
          user_id: string;
        }[];
      };
      team_has_verified_results: {
        Args: { p_team_id: string };
        Returns: boolean;
      };
      team_members_list: {
        Args: { p_team_id: string };
        Returns: {
          athlete_id: string;
          claimed: boolean;
          full_name: string;
          joined_at: string;
          photo_url: string;
          primary_position: string;
          slug: string;
        }[];
      };
      team_pending_invitations: {
        Args: { p_team_id: string };
        Returns: {
          email: string;
          expired: boolean;
          expires_at: string;
          id: string;
          invite_type: Database["public"]["Enums"]["invitation_type"];
          label: string;
          sent_at: string;
        }[];
      };
      team_roster_entries: {
        Args: { p_team_id: string };
        Returns: {
          athlete_id: string;
          full_name: string;
          jersey_number: number;
          joined_at: string;
          photo_url: string;
          primary_position: string;
          slug: string;
          status: string;
        }[];
      };
      team_rosters: {
        Args: { p_team_id: string };
        Returns: {
          accepted_count: number;
          age_group: string;
          can_delete: boolean;
          can_edit: boolean;
          format: string;
          gender_category: string;
          league_name: string;
          pending_count: number;
          registration_id: string;
          registration_status: string;
          rejection_reason: string;
          roster_limit: number;
          roster_unlocked: boolean;
          season: string;
          start_date: string;
          tournament_id: string;
          tournament_name: string;
          tournament_status: string;
        }[];
      };
      team_tournament_history: {
        Args: { p_team_id: string };
        Returns: {
          league_id: string;
          league_name: string;
          league_slug: string;
          season: string;
          start_date: string;
          status: string;
          tournament_id: string;
          tournament_name: string;
          tournament_slug: string;
        }[];
      };
      team_tournaments_roster: {
        Args: { p_team_id: string };
        Returns: {
          athlete_id: string;
          full_name: string;
          jersey_number: number;
          joined_at: string;
          photo_url: string;
          primary_position: string;
          season: string;
          slug: string;
          status: string;
          tournament_id: string;
          tournament_name: string;
          tournament_slug: string;
        }[];
      };
      tournament_has_verified_results: {
        Args: { p_tournament_id: string };
        Returns: boolean;
      };
      tournament_roster: {
        Args: { p_registration_id: string };
        Returns: {
          athlete_id: string;
          athlete_name: string;
          athlete_slug: string;
          claimed: boolean;
          created_at: string;
          entry_id: string;
          flags: string[];
          jersey_number: number;
          photo_url: string;
          position: string;
          primary_position: string;
          rejection_reason: string;
          status: string;
        }[];
      };
      tournament_roster_summary: {
        Args: { p_tournament_id: string };
        Returns: {
          accepted_count: number;
          flagged_count: number;
          logo_url: string;
          pending_count: number;
          registration_id: string;
          roster_unlocked: boolean;
          team_id: string;
          team_name: string;
          team_slug: string;
        }[];
      };
      tournament_team_has_results: {
        Args: { p_team_id: string; p_tournament_id: string };
        Returns: boolean;
      };
      update_fixture: {
        Args: {
          p_attendance: number;
          p_away_team_id: string;
          p_fixture_id: string;
          p_home_team_id: string;
          p_pitch: string;
          p_referee_name: string;
          p_scheduled_at: string;
          p_venue: string;
        };
        Returns: undefined;
      };
      update_roster_entry: {
        Args: { p_entry_id: string; p_jersey: number; p_position: string };
        Returns: undefined;
      };
      verification_queue: {
        Args: { p_limit?: number; p_offset?: number };
        Returns: {
          away_score: number;
          away_team_name: string;
          fixture_id: string;
          home_score: number;
          home_team_name: string;
          league_name: string;
          open_disputes: number;
          result_status: string;
          scheduled_at: string;
          submitted_at: string;
          total_count: number;
          tournament_id: string;
          tournament_name: string;
        }[];
      };
      verify_result: {
        Args: { p_approve: boolean; p_fixture_id: string; p_reason?: string };
        Returns: undefined;
      };
      void_fixture: {
        Args: { p_fixture_id: string; p_reason: string };
        Returns: undefined;
      };
      withdraw_roster_entry: {
        Args: { p_entry_id: string };
        Returns: undefined;
      };
      withdraw_tournament_registration: {
        Args: { p_registration_id: string };
        Returns: undefined;
      };
      workspace_dashboard_counts: {
        Args: { p_workspace_id: string; p_workspace_type: string };
        Returns: {
          active_athletes: number;
          active_tournaments: number;
          approved_results: number;
          leagues_count: number;
          pending_results: number;
          registered_teams: number;
          tournament_entries: number;
          upcoming_fixtures: number;
        }[];
      };
      workspace_dashboard_fixtures: {
        Args: {
          p_limit?: number;
          p_mode?: string;
          p_workspace_id: string;
          p_workspace_type: string;
        };
        Returns: {
          away_score: number;
          away_team_name: string;
          fixture_status: string;
          has_open_dispute: boolean;
          home_score: number;
          home_team_name: string;
          id: string;
          league_name: string;
          pitch: string;
          result_status: string;
          scheduled_at: string;
          tournament_id: string;
          tournament_name: string;
          venue: string;
        }[];
      };
      workspace_recent_activity: {
        Args: {
          p_limit?: number;
          p_workspace_id: string;
          p_workspace_type: string;
        };
        Returns: {
          action: string;
          actor_name: string;
          created_at: string;
          entity_id: string;
          entity_type: string;
          id: string;
        }[];
      };
    };
    Enums: {
      app_role:
        | "super_admin"
        | "admin"
        | "federation_admin"
        | "league_admin"
        | "team_admin"
        | "athlete";
      fixture_status:
        | "scheduled"
        | "in_progress"
        | "completed"
        | "cancelled"
        | "postponed";
      invitation_status: "pending" | "accepted" | "revoked" | "expired";
      invitation_type:
        | "athlete_claim"
        | "team_join"
        | "team_claim"
        | "league_claim"
        | "org_claim";
      platform_role: "user" | "super_admin";
      registration_status:
        | "pending"
        | "approved"
        | "rejected"
        | "withdrawn"
        | "invited";
      roster_entry_status: "pending" | "accepted" | "rejected" | "withdrawn";
      tournament_status:
        | "draft"
        | "registration_open"
        | "in_progress"
        | "completed"
        | "cancelled";
      verification_status: "pending" | "approved" | "rejected";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      app_role: [
        "super_admin",
        "admin",
        "federation_admin",
        "league_admin",
        "team_admin",
        "athlete",
      ],
      fixture_status: [
        "scheduled",
        "in_progress",
        "completed",
        "cancelled",
        "postponed",
      ],
      invitation_status: ["pending", "accepted", "revoked", "expired"],
      invitation_type: [
        "athlete_claim",
        "team_join",
        "team_claim",
        "league_claim",
        "org_claim",
      ],
      platform_role: ["user", "super_admin"],
      registration_status: [
        "pending",
        "approved",
        "rejected",
        "withdrawn",
        "invited",
      ],
      roster_entry_status: ["pending", "accepted", "rejected", "withdrawn"],
      tournament_status: [
        "draft",
        "registration_open",
        "in_progress",
        "completed",
        "cancelled",
      ],
      verification_status: ["pending", "approved", "rejected"],
    },
  },
} as const;
