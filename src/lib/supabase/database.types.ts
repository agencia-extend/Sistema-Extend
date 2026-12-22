
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "ad_account_access": {
                  Row: {
                    "ad_account_id": string,"created_at": string,"granted_by": string | null,"organization_id": string,"profile_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ad_account_id": string,"created_at"?: string,"granted_by"?: string | null,"organization_id": string,"profile_id": string
                  }
                  Update: {
                    "ad_account_id"?: string,"created_at"?: string,"granted_by"?: string | null,"organization_id"?: string,"profile_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_account_access_ad_account_id_fkey"
      columns: ["ad_account_id"]
isOneToOne: false
      referencedRelation: "ad_accounts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_account_access_granted_by_fkey"
      columns: ["granted_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_account_access_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_account_access_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_accounts": {
                  Row: {
                    "account_status_code": number | null,"amount_spent_cents": number | null,"balance_cents": number | null,"client_id": string | null,"connection_id": string | null,"created_at": string,"currency": string | null,"disable_reason": number | null,"external_id": string,"funding_display": string | null,"funds_cents": number | null,"id": string,"is_enabled": boolean,"is_prepay": boolean | null,"last_seen_at": string,"login_customer_id": string | null,"manager_id": string | null,"name": string,"organization_id": string,"provider": string,"spend_cap_cents": number | null,"status_label": string | null,"sync_error": string | null,"synced_at": string | null,"timezone": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "account_status_code"?: number | null,"amount_spent_cents"?: number | null,"balance_cents"?: number | null,"client_id"?: string | null,"connection_id"?: string | null,"created_at"?: string,"currency"?: string | null,"disable_reason"?: number | null,"external_id": string,"funding_display"?: string | null,"funds_cents"?: number | null,"id"?: string,"is_enabled"?: boolean,"is_prepay"?: boolean | null,"last_seen_at"?: string,"login_customer_id"?: string | null,"manager_id"?: string | null,"name": string,"organization_id": string,"provider": string,"spend_cap_cents"?: number | null,"status_label"?: string | null,"sync_error"?: string | null,"synced_at"?: string | null,"timezone"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "account_status_code"?: number | null,"amount_spent_cents"?: number | null,"balance_cents"?: number | null,"client_id"?: string | null,"connection_id"?: string | null,"created_at"?: string,"currency"?: string | null,"disable_reason"?: number | null,"external_id"?: string,"funding_display"?: string | null,"funds_cents"?: number | null,"id"?: string,"is_enabled"?: boolean,"is_prepay"?: boolean | null,"last_seen_at"?: string,"login_customer_id"?: string | null,"manager_id"?: string | null,"name"?: string,"organization_id"?: string,"provider"?: string,"spend_cap_cents"?: number | null,"status_label"?: string | null,"sync_error"?: string | null,"synced_at"?: string | null,"timezone"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_accounts_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_accounts_connection_id_fkey"
      columns: ["connection_id"]
isOneToOne: false
      referencedRelation: "integration_connections"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_accounts_manager_id_fkey"
      columns: ["manager_id"]
isOneToOne: false
      referencedRelation: "ad_managers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_accounts_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_alert_settings": {
                  Row: {
                    "client_id": string | null,"daily_spend_max_cents": number | null,"fatigue_ctr_drop": number,"fatigue_enabled": boolean,"fatigue_frequency": number,"funds_days": number,"funds_min_cents": number | null,"id": string,"no_delivery": boolean,"organization_id": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id"?: string | null,"daily_spend_max_cents"?: number | null,"fatigue_ctr_drop"?: number,"fatigue_enabled"?: boolean,"fatigue_frequency"?: number,"funds_days"?: number,"funds_min_cents"?: number | null,"id"?: string,"no_delivery"?: boolean,"organization_id": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "client_id"?: string | null,"daily_spend_max_cents"?: number | null,"fatigue_ctr_drop"?: number,"fatigue_enabled"?: boolean,"fatigue_frequency"?: number,"funds_days"?: number,"funds_min_cents"?: number | null,"id"?: string,"no_delivery"?: boolean,"organization_id"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_alert_settings_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_alert_settings_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_alert_settings_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_alerts": {
                  Row: {
                    "ack_at": string | null,"ack_by": string | null,"body": string | null,"client_id": string | null,"href": string | null,"id": string,"kind": string,"last_seen_at": string,"opened_at": string,"organization_id": string,"resolution": string | null,"resolved_at": string | null,"resolved_by": string | null,"status": string,"subject": string,"times_seen": number,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ack_at"?: string | null,"ack_by"?: string | null,"body"?: string | null,"client_id"?: string | null,"href"?: string | null,"id"?: string,"kind": string,"last_seen_at"?: string,"opened_at"?: string,"organization_id": string,"resolution"?: string | null,"resolved_at"?: string | null,"resolved_by"?: string | null,"status"?: string,"subject": string,"times_seen"?: number,"title": string
                  }
                  Update: {
                    "ack_at"?: string | null,"ack_by"?: string | null,"body"?: string | null,"client_id"?: string | null,"href"?: string | null,"id"?: string,"kind"?: string,"last_seen_at"?: string,"opened_at"?: string,"organization_id"?: string,"resolution"?: string | null,"resolved_at"?: string | null,"resolved_by"?: string | null,"status"?: string,"subject"?: string,"times_seen"?: number,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_alerts_ack_by_fkey"
      columns: ["ack_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_alerts_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_alerts_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_alerts_resolved_by_fkey"
      columns: ["resolved_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_campaigns": {
                  Row: {
                    "ad_account_id": string,"daily_budget_cents": number | null,"effective_status": string | null,"ends_at": string | null,"external_id": string,"id": string,"last_seen_at": string,"lifetime_budget_cents": number | null,"name": string,"objective": string | null,"starts_at": string | null,"status": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "ad_account_id": string,"daily_budget_cents"?: number | null,"effective_status"?: string | null,"ends_at"?: string | null,"external_id": string,"id"?: string,"last_seen_at"?: string,"lifetime_budget_cents"?: number | null,"name": string,"objective"?: string | null,"starts_at"?: string | null,"status"?: string | null
                  }
                  Update: {
                    "ad_account_id"?: string,"daily_budget_cents"?: number | null,"effective_status"?: string | null,"ends_at"?: string | null,"external_id"?: string,"id"?: string,"last_seen_at"?: string,"lifetime_budget_cents"?: number | null,"name"?: string,"objective"?: string | null,"starts_at"?: string | null,"status"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_campaigns_ad_account_id_fkey"
      columns: ["ad_account_id"]
isOneToOne: false
      referencedRelation: "ad_accounts"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_goals": {
                  Row: {
                    "client_id": string,"created_at": string,"created_by": string | null,"id": string,"max_cost_cents": number | null,"min_roas": number | null,"month": string,"notes": string | null,"organization_id": string,"result_kind": string,"results_target": number | null,"spend_cents": number | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"max_cost_cents"?: number | null,"min_roas"?: number | null,"month": string,"notes"?: string | null,"organization_id"?: string,"result_kind": string,"results_target"?: number | null,"spend_cents"?: number | null,"updated_at"?: string
                  }
                  Update: {
                    "client_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"max_cost_cents"?: number | null,"min_roas"?: number | null,"month"?: string,"notes"?: string | null,"organization_id"?: string,"result_kind"?: string,"results_target"?: number | null,"spend_cents"?: number | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_goals_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_goals_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_goals_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_insights_daily": {
                  Row: {
                    "ad_account_id": string,"clicks": number,"date": string,"impressions": number,"landing_page_views": number,"leads": number,"level": string,"link_clicks": number,"messages": number,"object_external_id": string,"purchase_value_cents": number,"purchases": number,"reach": number,"spend_cents": number,"thruplays": number,"video_views": number
                  }
                  ComputedFields: never
                  Insert: {
                    "ad_account_id": string,"clicks"?: number,"date": string,"impressions"?: number,"landing_page_views"?: number,"leads"?: number,"level": string,"link_clicks"?: number,"messages"?: number,"object_external_id": string,"purchase_value_cents"?: number,"purchases"?: number,"reach"?: number,"spend_cents"?: number,"thruplays"?: number,"video_views"?: number
                  }
                  Update: {
                    "ad_account_id"?: string,"clicks"?: number,"date"?: string,"impressions"?: number,"landing_page_views"?: number,"leads"?: number,"level"?: string,"link_clicks"?: number,"messages"?: number,"object_external_id"?: string,"purchase_value_cents"?: number,"purchases"?: number,"reach"?: number,"spend_cents"?: number,"thruplays"?: number,"video_views"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_insights_daily_ad_account_id_fkey"
      columns: ["ad_account_id"]
isOneToOne: false
      referencedRelation: "ad_accounts"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_managers": {
                  Row: {
                    "connection_id": string | null,"created_at": string,"external_id": string,"id": string,"last_seen_at": string,"name": string,"organization_id": string,"provider": string
                  }
                  ComputedFields: never
                  Insert: {
                    "connection_id"?: string | null,"created_at"?: string,"external_id": string,"id"?: string,"last_seen_at"?: string,"name": string,"organization_id": string,"provider": string
                  }
                  Update: {
                    "connection_id"?: string | null,"created_at"?: string,"external_id"?: string,"id"?: string,"last_seen_at"?: string,"name"?: string,"organization_id"?: string,"provider"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_managers_connection_id_fkey"
      columns: ["connection_id"]
isOneToOne: false
      referencedRelation: "integration_connections"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_managers_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_rejections": {
                  Row: {
                    "ad_external_id": string | null,"ad_name": string | null,"angle": string,"client_id": string,"created_at": string,"created_by": string | null,"format": string | null,"id": string,"lesson": string | null,"library_id": string | null,"organization_id": string,"outcome": string | null,"platform": string,"policy_text": string,"reason": string,"rejected_on": string,"source": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ad_external_id"?: string | null,"ad_name"?: string | null,"angle": string,"client_id": string,"created_at"?: string,"created_by"?: string | null,"format"?: string | null,"id"?: string,"lesson"?: string | null,"library_id"?: string | null,"organization_id"?: string,"outcome"?: string | null,"platform"?: string,"policy_text": string,"reason": string,"rejected_on"?: string,"source"?: string,"updated_at"?: string
                  }
                  Update: {
                    "ad_external_id"?: string | null,"ad_name"?: string | null,"angle"?: string,"client_id"?: string,"created_at"?: string,"created_by"?: string | null,"format"?: string | null,"id"?: string,"lesson"?: string | null,"library_id"?: string | null,"organization_id"?: string,"outcome"?: string | null,"platform"?: string,"policy_text"?: string,"reason"?: string,"rejected_on"?: string,"source"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_rejections_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_rejections_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_rejections_library_id_fkey"
      columns: ["library_id"]
isOneToOne: false
      referencedRelation: "creative_library"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_rejections_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_sets": {
                  Row: {
                    "ad_account_id": string,"campaign_id": string | null,"daily_budget_cents": number | null,"effective_status": string | null,"external_id": string,"id": string,"last_seen_at": string,"lifetime_budget_cents": number | null,"name": string,"optimization_goal": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "ad_account_id": string,"campaign_id"?: string | null,"daily_budget_cents"?: number | null,"effective_status"?: string | null,"external_id": string,"id"?: string,"last_seen_at"?: string,"lifetime_budget_cents"?: number | null,"name": string,"optimization_goal"?: string | null
                  }
                  Update: {
                    "ad_account_id"?: string,"campaign_id"?: string | null,"daily_budget_cents"?: number | null,"effective_status"?: string | null,"external_id"?: string,"id"?: string,"last_seen_at"?: string,"lifetime_budget_cents"?: number | null,"name"?: string,"optimization_goal"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_sets_ad_account_id_fkey"
      columns: ["ad_account_id"]
isOneToOne: false
      referencedRelation: "ad_accounts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_sets_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "ad_campaigns"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_sync_runs": {
                  Row: {
                    "ad_account_id": string,"counts": NonNullable<Json>,"error": string | null,"finished_at": string | null,"id": string,"ok": boolean | null,"started_at": string,"trigger": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ad_account_id": string,"counts"?: NonNullable<Json>,"error"?: string | null,"finished_at"?: string | null,"id"?: string,"ok"?: boolean | null,"started_at"?: string,"trigger": string
                  }
                  Update: {
                    "ad_account_id"?: string,"counts"?: NonNullable<Json>,"error"?: string | null,"finished_at"?: string | null,"id"?: string,"ok"?: boolean | null,"started_at"?: string,"trigger"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_sync_runs_ad_account_id_fkey"
      columns: ["ad_account_id"]
isOneToOne: false
      referencedRelation: "ad_accounts"
      referencedColumns: ["id"]
    }
                  ]
                },"ads": {
                  Row: {
                    "ad_account_id": string,"ad_set_id": string | null,"campaign_id": string | null,"creative_external_id": string | null,"effective_status": string | null,"external_id": string,"frequency_7d": number | null,"frequency_at": string | null,"id": string,"impressions_7d": number | null,"last_seen_at": string,"name": string,"review_feedback": string | null,"thumbnail_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "ad_account_id": string,"ad_set_id"?: string | null,"campaign_id"?: string | null,"creative_external_id"?: string | null,"effective_status"?: string | null,"external_id": string,"frequency_7d"?: number | null,"frequency_at"?: string | null,"id"?: string,"impressions_7d"?: number | null,"last_seen_at"?: string,"name": string,"review_feedback"?: string | null,"thumbnail_url"?: string | null
                  }
                  Update: {
                    "ad_account_id"?: string,"ad_set_id"?: string | null,"campaign_id"?: string | null,"creative_external_id"?: string | null,"effective_status"?: string | null,"external_id"?: string,"frequency_7d"?: number | null,"frequency_at"?: string | null,"id"?: string,"impressions_7d"?: number | null,"last_seen_at"?: string,"name"?: string,"review_feedback"?: string | null,"thumbnail_url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "ads_ad_account_id_fkey"
      columns: ["ad_account_id"]
isOneToOne: false
      referencedRelation: "ad_accounts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ads_ad_set_id_fkey"
      columns: ["ad_set_id"]
isOneToOne: false
      referencedRelation: "ad_sets"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ads_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "ad_campaigns"
      referencedColumns: ["id"]
    }
                  ]
                },"ads_report_files": {
                  Row: {
                    "client_id": string,"frequency": string,"id": string,"organization_id": string,"period_end": string,"period_start": string,"sent_at": string,"sent_by": string | null,"size_bytes": number,"storage_path": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"frequency": string,"id"?: string,"organization_id": string,"period_end": string,"period_start": string,"sent_at"?: string,"sent_by"?: string | null,"size_bytes": number,"storage_path": string
                  }
                  Update: {
                    "client_id"?: string,"frequency"?: string,"id"?: string,"organization_id"?: string,"period_end"?: string,"period_start"?: string,"sent_at"?: string,"sent_by"?: string | null,"size_bytes"?: number,"storage_path"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ads_report_files_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ads_report_files_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ads_report_files_sent_by_fkey"
      columns: ["sent_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"approval_links": {
                  Row: {
                    "comment": string | null,"created_at": string,"created_by": string | null,"decided_at": string | null,"decision": string | null,"delivery_id": string | null,"expires_at": string,"id": string,"reviewer_ip": string | null,"reviewer_name": string | null,"revoked_at": string | null,"task_id": string,"token_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "comment"?: string | null,"created_at"?: string,"created_by"?: string | null,"decided_at"?: string | null,"decision"?: string | null,"delivery_id"?: string | null,"expires_at": string,"id"?: string,"reviewer_ip"?: string | null,"reviewer_name"?: string | null,"revoked_at"?: string | null,"task_id": string,"token_hash": string
                  }
                  Update: {
                    "comment"?: string | null,"created_at"?: string,"created_by"?: string | null,"decided_at"?: string | null,"decision"?: string | null,"delivery_id"?: string | null,"expires_at"?: string,"id"?: string,"reviewer_ip"?: string | null,"reviewer_name"?: string | null,"revoked_at"?: string | null,"task_id"?: string,"token_hash"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "approval_links_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "approval_links_delivery_id_fkey"
      columns: ["delivery_id"]
isOneToOne: false
      referencedRelation: "task_deliveries"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "approval_links_task_id_fkey"
      columns: ["task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"audit_logs": {
                  Row: {
                    "action": string,"actor_id": string | null,"changes": NonNullable<Json>,"created_at": string,"entity_id": string | null,"entity_type": string,"id": number,"organization_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_id"?: string | null,"changes"?: NonNullable<Json>,"created_at"?: string,"entity_id"?: string | null,"entity_type": string,"id"?: never,"organization_id"?: string | null
                  }
                  Update: {
                    "action"?: string,"actor_id"?: string | null,"changes"?: NonNullable<Json>,"created_at"?: string,"entity_id"?: string | null,"entity_type"?: string,"id"?: never,"organization_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "audit_logs_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"board_columns": {
                  Row: {
                    "board_id": string,"color": string,"id": string,"is_done": boolean,"name": string,"position": number
                  }
                  ComputedFields: never
                  Insert: {
                    "board_id": string,"color"?: string,"id"?: string,"is_done"?: boolean,"name": string,"position"?: number
                  }
                  Update: {
                    "board_id"?: string,"color"?: string,"id"?: string,"is_done"?: boolean,"name"?: string,"position"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "board_columns_board_id_fkey"
      columns: ["board_id"]
isOneToOne: false
      referencedRelation: "boards"
      referencedColumns: ["id"]
    }
                  ]
                },"boards": {
                  Row: {
                    "archived_at": string | null,"client_id": string | null,"created_at": string,"created_by": string | null,"id": string,"name": string,"organization_id": string,"sector_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "archived_at"?: string | null,"client_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"name": string,"organization_id": string,"sector_id"?: string | null
                  }
                  Update: {
                    "archived_at"?: string | null,"client_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"name"?: string,"organization_id"?: string,"sector_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "boards_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "boards_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "boards_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "boards_sector_id_fkey"
      columns: ["sector_id"]
isOneToOne: false
      referencedRelation: "sectors"
      referencedColumns: ["id"]
    }
                  ]
                },"budget_approvals": {
                  Row: {
                    "amount_cents": number,"approved_by": string,"approved_on": string,"channel": string,"client_id": string,"created_at": string,"created_by": string | null,"id": string,"notes": string | null,"organization_id": string,"period_end": string,"period_start": string,"platform": string,"proof_file_id": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_cents": number,"approved_by": string,"approved_on": string,"channel": string,"client_id": string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"notes"?: string | null,"organization_id"?: string,"period_end": string,"period_start": string,"platform": string,"proof_file_id"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "amount_cents"?: number,"approved_by"?: string,"approved_on"?: string,"channel"?: string,"client_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"notes"?: string | null,"organization_id"?: string,"period_end"?: string,"period_start"?: string,"platform"?: string,"proof_file_id"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "budget_approvals_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "budget_approvals_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "budget_approvals_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "budget_approvals_proof_file_id_fkey"
      columns: ["proof_file_id"]
isOneToOne: false
      referencedRelation: "client_files"
      referencedColumns: ["id"]
    }
                  ]
                },"cadence_enrollments": {
                  Row: {
                    "created_by": string | null,"ended_at": string | null,"id": string,"lead_id": string,"organization_id": string,"paused_at": string | null,"reason": string | null,"started_at": string,"status": string,"template_id": string | null,"template_name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_by"?: string | null,"ended_at"?: string | null,"id"?: string,"lead_id": string,"organization_id": string,"paused_at"?: string | null,"reason"?: string | null,"started_at"?: string,"status"?: string,"template_id"?: string | null,"template_name": string
                  }
                  Update: {
                    "created_by"?: string | null,"ended_at"?: string | null,"id"?: string,"lead_id"?: string,"organization_id"?: string,"paused_at"?: string | null,"reason"?: string | null,"started_at"?: string,"status"?: string,"template_id"?: string | null,"template_name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "cadence_enrollments_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cadence_enrollments_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cadence_enrollments_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cadence_enrollments_template_id_fkey"
      columns: ["template_id"]
isOneToOne: false
      referencedRelation: "cadence_templates"
      referencedColumns: ["id"]
    }
                  ]
                },"cadence_steps": {
                  Row: {
                    "auto_send": boolean,"day_offset": number,"id": string,"kind": string,"message": string,"position": number,"template_id": string,"time_of_day": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "auto_send"?: boolean,"day_offset": number,"id"?: string,"kind": string,"message"?: string,"position": number,"template_id": string,"time_of_day"?: string,"title": string
                  }
                  Update: {
                    "auto_send"?: boolean,"day_offset"?: number,"id"?: string,"kind"?: string,"message"?: string,"position"?: number,"template_id"?: string,"time_of_day"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "cadence_steps_template_id_fkey"
      columns: ["template_id"]
isOneToOne: false
      referencedRelation: "cadence_templates"
      referencedColumns: ["id"]
    }
                  ]
                },"cadence_templates": {
                  Row: {
                    "description": string,"id": string,"is_active": boolean,"name": string,"organization_id": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "description"?: string,"id"?: string,"is_active"?: boolean,"name": string,"organization_id"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "description"?: string,"id"?: string,"is_active"?: boolean,"name"?: string,"organization_id"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "cadence_templates_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cadence_templates_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"calendar_attendees": {
                  Row: {
                    "event_id": string,"profile_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "event_id": string,"profile_id": string
                  }
                  Update: {
                    "event_id"?: string,"profile_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "calendar_attendees_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "calendar_events"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "calendar_attendees_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"calendar_event_links": {
                  Row: {
                    "connection_id": string | null,"event_id": string,"google_event_id": string,"profile_id": string,"synced_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "connection_id"?: string | null,"event_id": string,"google_event_id": string,"profile_id": string,"synced_at"?: string
                  }
                  Update: {
                    "connection_id"?: string | null,"event_id"?: string,"google_event_id"?: string,"profile_id"?: string,"synced_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "calendar_event_links_connection_id_fkey"
      columns: ["connection_id"]
isOneToOne: false
      referencedRelation: "integration_connections"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "calendar_event_links_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"calendar_events": {
                  Row: {
                    "client_id": string | null,"created_at": string,"created_by": string | null,"ends_at": string,"id": string,"kind": string,"link": string | null,"location": string | null,"notes": string | null,"organization_id": string,"sector_id": string | null,"starts_at": string,"task_id": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"ends_at": string,"id"?: string,"kind"?: string,"link"?: string | null,"location"?: string | null,"notes"?: string | null,"organization_id": string,"sector_id"?: string | null,"starts_at": string,"task_id"?: string | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "client_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"ends_at"?: string,"id"?: string,"kind"?: string,"link"?: string | null,"location"?: string | null,"notes"?: string | null,"organization_id"?: string,"sector_id"?: string | null,"starts_at"?: string,"task_id"?: string | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "calendar_events_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "calendar_events_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "calendar_events_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "calendar_events_sector_id_fkey"
      columns: ["sector_id"]
isOneToOne: false
      referencedRelation: "sectors"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "calendar_events_task_id_fkey"
      columns: ["task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"campaign_plan_creatives": {
                  Row: {
                    "id": string,"library_id": string | null,"plan_id": string,"request_task_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"library_id"?: string | null,"plan_id": string,"request_task_id"?: string | null
                  }
                  Update: {
                    "id"?: string,"library_id"?: string | null,"plan_id"?: string,"request_task_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "campaign_plan_creatives_library_id_fkey"
      columns: ["library_id"]
isOneToOne: false
      referencedRelation: "creative_library"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "campaign_plan_creatives_plan_id_fkey"
      columns: ["plan_id"]
isOneToOne: false
      referencedRelation: "campaign_plans"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "campaign_plan_creatives_request_task_id_fkey"
      columns: ["request_task_id"]
isOneToOne: false
      referencedRelation: "creative_requests"
      referencedColumns: ["task_id"]
    }
                  ]
                },"campaign_plans": {
                  Row: {
                    "approved_by": string | null,"approved_on": string | null,"audience": string,"budget_cents": number,"budget_type": string,"campaign_id": string | null,"client_id": string,"created_at": string,"created_by": string | null,"end_date": string | null,"id": string,"link_source": string | null,"name": string,"notes": string | null,"objective": string,"organization_id": string,"platform": string,"start_date": string,"status": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "approved_by"?: string | null,"approved_on"?: string | null,"audience": string,"budget_cents": number,"budget_type": string,"campaign_id"?: string | null,"client_id": string,"created_at"?: string,"created_by"?: string | null,"end_date"?: string | null,"id"?: string,"link_source"?: string | null,"name": string,"notes"?: string | null,"objective": string,"organization_id"?: string,"platform": string,"start_date": string,"status"?: string,"updated_at"?: string
                  }
                  Update: {
                    "approved_by"?: string | null,"approved_on"?: string | null,"audience"?: string,"budget_cents"?: number,"budget_type"?: string,"campaign_id"?: string | null,"client_id"?: string,"created_at"?: string,"created_by"?: string | null,"end_date"?: string | null,"id"?: string,"link_source"?: string | null,"name"?: string,"notes"?: string | null,"objective"?: string,"organization_id"?: string,"platform"?: string,"start_date"?: string,"status"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "campaign_plans_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "ad_campaigns"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "campaign_plans_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "campaign_plans_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "campaign_plans_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"change_logs": {
                  Row: {
                    "ad_account_id": string | null,"category": string,"client_id": string,"created_at": string,"created_by": string | null,"happened_on": string,"id": string,"organization_id": string,"platform": string | null,"source": string,"updated_at": string,"what": string,"why": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ad_account_id"?: string | null,"category": string,"client_id": string,"created_at"?: string,"created_by"?: string | null,"happened_on"?: string,"id"?: string,"organization_id"?: string,"platform"?: string | null,"source"?: string,"updated_at"?: string,"what": string,"why": string
                  }
                  Update: {
                    "ad_account_id"?: string | null,"category"?: string,"client_id"?: string,"created_at"?: string,"created_by"?: string | null,"happened_on"?: string,"id"?: string,"organization_id"?: string,"platform"?: string | null,"source"?: string,"updated_at"?: string,"what"?: string,"why"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "change_logs_ad_account_id_fkey"
      columns: ["ad_account_id"]
isOneToOne: false
      referencedRelation: "ad_accounts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "change_logs_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "change_logs_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "change_logs_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"client_accounts": {
                  Row: {
                    "client_id": string,"created_at": string,"id": string,"kind": string,"label": string | null,"value": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"created_at"?: string,"id"?: string,"kind": string,"label"?: string | null,"value": string
                  }
                  Update: {
                    "client_id"?: string,"created_at"?: string,"id"?: string,"kind"?: string,"label"?: string | null,"value"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_accounts_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    }
                  ]
                },"client_connect_links": {
                  Row: {
                    "client_id": string,"connection_id": string | null,"created_at": string,"created_by": string | null,"expires_at": string,"id": string,"organization_id": string,"provider": string,"revoked_at": string | null,"token_hash": string,"used_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"connection_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"expires_at": string,"id"?: string,"organization_id": string,"provider"?: string,"revoked_at"?: string | null,"token_hash": string,"used_at"?: string | null
                  }
                  Update: {
                    "client_id"?: string,"connection_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"expires_at"?: string,"id"?: string,"organization_id"?: string,"provider"?: string,"revoked_at"?: string | null,"token_hash"?: string,"used_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_connect_links_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_connect_links_connection_id_fkey"
      columns: ["connection_id"]
isOneToOne: false
      referencedRelation: "integration_connections"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_connect_links_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_connect_links_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"client_contacts": {
                  Row: {
                    "client_id": string,"created_at": string,"email": string | null,"id": string,"is_primary": boolean,"name": string,"phone": string | null,"role": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"created_at"?: string,"email"?: string | null,"id"?: string,"is_primary"?: boolean,"name": string,"phone"?: string | null,"role"?: string | null
                  }
                  Update: {
                    "client_id"?: string,"created_at"?: string,"email"?: string | null,"id"?: string,"is_primary"?: boolean,"name"?: string,"phone"?: string | null,"role"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_contacts_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    }
                  ]
                },"client_contracts": {
                  Row: {
                    "client_id": string,"created_at": string,"created_by": string | null,"ends_on": string | null,"id": string,"monthly_fee_cents": number | null,"notes": string | null,"scope_text": string | null,"starts_on": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"created_at"?: string,"created_by"?: string | null,"ends_on"?: string | null,"id"?: string,"monthly_fee_cents"?: number | null,"notes"?: string | null,"scope_text"?: string | null,"starts_on": string
                  }
                  Update: {
                    "client_id"?: string,"created_at"?: string,"created_by"?: string | null,"ends_on"?: string | null,"id"?: string,"monthly_fee_cents"?: number | null,"notes"?: string | null,"scope_text"?: string | null,"starts_on"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_contracts_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_contracts_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"client_files": {
                  Row: {
                    "category": string,"client_id": string,"created_at": string,"folder": string,"id": string,"meeting_id": string | null,"mime_type": string | null,"name": string,"size_bytes": number | null,"storage_path": string,"uploaded_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "category"?: string,"client_id": string,"created_at"?: string,"folder"?: string,"id"?: string,"meeting_id"?: string | null,"mime_type"?: string | null,"name": string,"size_bytes"?: number | null,"storage_path": string,"uploaded_by"?: string | null
                  }
                  Update: {
                    "category"?: string,"client_id"?: string,"created_at"?: string,"folder"?: string,"id"?: string,"meeting_id"?: string | null,"mime_type"?: string | null,"name"?: string,"size_bytes"?: number | null,"storage_path"?: string,"uploaded_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_files_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_files_meeting_id_fkey"
      columns: ["meeting_id"]
isOneToOne: false
      referencedRelation: "client_meetings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_files_uploaded_by_fkey"
      columns: ["uploaded_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"client_ideas": {
                  Row: {
                    "body": string | null,"client_id": string,"converted_task_id": string | null,"created_at": string,"created_by": string | null,"id": string,"link": string | null,"tags": (string)[],"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string | null,"client_id": string,"converted_task_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"link"?: string | null,"tags"?: (string)[],"title": string
                  }
                  Update: {
                    "body"?: string | null,"client_id"?: string,"converted_task_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"link"?: string | null,"tags"?: (string)[],"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_ideas_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_ideas_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"client_imports": {
                  Row: {
                    "created_at": string,"created_by": string | null,"file_name": string,"id": string,"organization_id": string,"row_count": number,"undone_at": string | null,"undone_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"file_name": string,"id"?: string,"organization_id": string,"row_count"?: number,"undone_at"?: string | null,"undone_by"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"file_name"?: string,"id"?: string,"organization_id"?: string,"row_count"?: number,"undone_at"?: string | null,"undone_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_imports_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_imports_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_imports_undone_by_fkey"
      columns: ["undone_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"client_leads": {
                  Row: {
                    "ad_name": string | null,"campaign_ext_id": string | null,"campaign_id": string | null,"campaign_name": string | null,"client_id": string,"created_at": string,"created_by": string | null,"email": string | null,"external_key": string,"form_name": string | null,"id": string,"import_batch": string | null,"lead_at": string,"name": string | null,"organization_id": string,"phone": string | null,"quality": string | null,"quality_note": string | null,"rated_at": string | null,"rated_by": string | null,"rated_by_name": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "ad_name"?: string | null,"campaign_ext_id"?: string | null,"campaign_id"?: string | null,"campaign_name"?: string | null,"client_id": string,"created_at"?: string,"created_by"?: string | null,"email"?: string | null,"external_key": string,"form_name"?: string | null,"id"?: string,"import_batch"?: string | null,"lead_at": string,"name"?: string | null,"organization_id": string,"phone"?: string | null,"quality"?: string | null,"quality_note"?: string | null,"rated_at"?: string | null,"rated_by"?: string | null,"rated_by_name"?: string | null
                  }
                  Update: {
                    "ad_name"?: string | null,"campaign_ext_id"?: string | null,"campaign_id"?: string | null,"campaign_name"?: string | null,"client_id"?: string,"created_at"?: string,"created_by"?: string | null,"email"?: string | null,"external_key"?: string,"form_name"?: string | null,"id"?: string,"import_batch"?: string | null,"lead_at"?: string,"name"?: string | null,"organization_id"?: string,"phone"?: string | null,"quality"?: string | null,"quality_note"?: string | null,"rated_at"?: string | null,"rated_by"?: string | null,"rated_by_name"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_leads_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "ad_campaigns"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_leads_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_leads_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_leads_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_leads_rated_by_fkey"
      columns: ["rated_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"client_materials": {
                  Row: {
                    "category": string,"client_id": string,"created_at": string,"created_by": string,"file_id": string | null,"id": string,"notes": string | null,"title": string,"url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "category": string,"client_id": string,"created_at"?: string,"created_by"?: string,"file_id"?: string | null,"id"?: string,"notes"?: string | null,"title": string,"url"?: string | null
                  }
                  Update: {
                    "category"?: string,"client_id"?: string,"created_at"?: string,"created_by"?: string,"file_id"?: string | null,"id"?: string,"notes"?: string | null,"title"?: string,"url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_materials_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_materials_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_materials_file_id_fkey"
      columns: ["file_id"]
isOneToOne: false
      referencedRelation: "client_files"
      referencedColumns: ["id"]
    }
                  ]
                },"client_meetings": {
                  Row: {
                    "client_id": string,"created_at": string,"created_by": string | null,"held_at": string,"id": string,"kind": string,"link": string | null,"participant_ids": (string)[],"summary": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"created_at"?: string,"created_by"?: string | null,"held_at": string,"id"?: string,"kind"?: string,"link"?: string | null,"participant_ids"?: (string)[],"summary"?: string | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "client_id"?: string,"created_at"?: string,"created_by"?: string | null,"held_at"?: string,"id"?: string,"kind"?: string,"link"?: string | null,"participant_ids"?: (string)[],"summary"?: string | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_meetings_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_meetings_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"client_members": {
                  Row: {
                    "client_id": string,"created_at": string,"created_by": string | null,"is_default": boolean,"profile_id": string,"sector_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"created_at"?: string,"created_by"?: string | null,"is_default"?: boolean,"profile_id": string,"sector_id": string
                  }
                  Update: {
                    "client_id"?: string,"created_at"?: string,"created_by"?: string | null,"is_default"?: boolean,"profile_id"?: string,"sector_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_members_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_members_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_members_sector_id_fkey"
      columns: ["sector_id"]
isOneToOne: false
      referencedRelation: "sectors"
      referencedColumns: ["id"]
    }
                  ]
                },"client_milestones": {
                  Row: {
                    "client_id": string,"created_at": string,"done_at": string | null,"due_on": string | null,"id": string,"key": string,"position": number,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"created_at"?: string,"done_at"?: string | null,"due_on"?: string | null,"id"?: string,"key": string,"position": number,"title": string
                  }
                  Update: {
                    "client_id"?: string,"created_at"?: string,"done_at"?: string | null,"due_on"?: string | null,"id"?: string,"key"?: string,"position"?: number,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_milestones_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    }
                  ]
                },"client_months": {
                  Row: {
                    "client_id": string,"created_at": string,"ends_on": string,"id": string,"number": number,"starts_on": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"created_at"?: string,"ends_on": string,"id"?: string,"number": number,"starts_on": string
                  }
                  Update: {
                    "client_id"?: string,"created_at"?: string,"ends_on"?: string,"id"?: string,"number"?: number,"starts_on"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_months_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    }
                  ]
                },"client_onboarding": {
                  Row: {
                    "answers": NonNullable<Json>,"client_id": string,"completed_at": string | null,"completed_by": string | null,"form_id": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "answers"?: NonNullable<Json>,"client_id": string,"completed_at"?: string | null,"completed_by"?: string | null,"form_id": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "answers"?: NonNullable<Json>,"client_id"?: string,"completed_at"?: string | null,"completed_by"?: string | null,"form_id"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_onboarding_client_id_fkey"
      columns: ["client_id"]
isOneToOne: true
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_onboarding_completed_by_fkey"
      columns: ["completed_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_onboarding_form_id_fkey"
      columns: ["form_id"]
isOneToOne: false
      referencedRelation: "onboarding_forms"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_onboarding_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"client_report_settings": {
                  Row: {
                    "client_id": string,"frequency": string,"month_day": number,"send_hour": number,"template_id": string | null,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"frequency"?: string,"month_day"?: number,"send_hour"?: number,"template_id"?: string | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "client_id"?: string,"frequency"?: string,"month_day"?: number,"send_hour"?: number,"template_id"?: string | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_report_settings_client_id_fkey"
      columns: ["client_id"]
isOneToOne: true
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_report_settings_template_id_fkey"
      columns: ["template_id"]
isOneToOne: false
      referencedRelation: "report_templates"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_report_settings_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"client_reports": {
                  Row: {
                    "area": string,"call_task_id": string | null,"client_id": string,"created_at": string,"feedback": string | null,"feedback_at": string | null,"feedback_by": string | null,"feedback_note": string | null,"id": string,"link": string | null,"notes": string | null,"organization_id": string,"sent_by": string | null,"sent_on": string,"week_on": string
                  }
                  ComputedFields: never
                  Insert: {
                    "area": string,"call_task_id"?: string | null,"client_id": string,"created_at"?: string,"feedback"?: string | null,"feedback_at"?: string | null,"feedback_by"?: string | null,"feedback_note"?: string | null,"id"?: string,"link"?: string | null,"notes"?: string | null,"organization_id"?: string,"sent_by"?: string | null,"sent_on"?: string,"week_on"?: string
                  }
                  Update: {
                    "area"?: string,"call_task_id"?: string | null,"client_id"?: string,"created_at"?: string,"feedback"?: string | null,"feedback_at"?: string | null,"feedback_by"?: string | null,"feedback_note"?: string | null,"id"?: string,"link"?: string | null,"notes"?: string | null,"organization_id"?: string,"sent_by"?: string | null,"sent_on"?: string,"week_on"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_reports_call_task_id_fkey"
      columns: ["call_task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_reports_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_reports_feedback_by_fkey"
      columns: ["feedback_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_reports_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_reports_sent_by_fkey"
      columns: ["sent_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"client_services": {
                  Row: {
                    "client_id": string,"created_at": string,"ends_on": string | null,"id": string,"monthly_qty": number,"price_cents": number | null,"service_id": string,"starts_on": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"created_at"?: string,"ends_on"?: string | null,"id"?: string,"monthly_qty"?: number,"price_cents"?: number | null,"service_id": string,"starts_on"?: string
                  }
                  Update: {
                    "client_id"?: string,"created_at"?: string,"ends_on"?: string | null,"id"?: string,"monthly_qty"?: number,"price_cents"?: number | null,"service_id"?: string,"starts_on"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_services_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_services_service_id_fkey"
      columns: ["service_id"]
isOneToOne: false
      referencedRelation: "service_catalog"
      referencedColumns: ["id"]
    }
                  ]
                },"client_step_defaults": {
                  Row: {
                    "client_id": string,"profile_id": string,"step_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"profile_id": string,"step_id": string
                  }
                  Update: {
                    "client_id"?: string,"profile_id"?: string,"step_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_step_defaults_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_step_defaults_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_step_defaults_step_id_fkey"
      columns: ["step_id"]
isOneToOne: false
      referencedRelation: "workflow_steps"
      referencedColumns: ["id"]
    }
                  ]
                },"client_strategies": {
                  Row: {
                    "client_id": string,"draft": string,"published": string | null,"published_at": string | null,"published_by": string | null,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"draft"?: string,"published"?: string | null,"published_at"?: string | null,"published_by"?: string | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "client_id"?: string,"draft"?: string,"published"?: string | null,"published_at"?: string | null,"published_by"?: string | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_strategies_client_id_fkey"
      columns: ["client_id"]
isOneToOne: true
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_strategies_published_by_fkey"
      columns: ["published_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_strategies_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"client_timeline": {
                  Row: {
                    "actor_id": string | null,"client_id": string,"created_at": string,"data": NonNullable<Json>,"id": number,"kind": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id"?: string | null,"client_id": string,"created_at"?: string,"data"?: NonNullable<Json>,"id"?: never,"kind": string,"title": string
                  }
                  Update: {
                    "actor_id"?: string | null,"client_id"?: string,"created_at"?: string,"data"?: NonNullable<Json>,"id"?: never,"kind"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_timeline_actor_id_fkey"
      columns: ["actor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_timeline_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    }
                  ]
                },"clients": {
                  Row: {
                    "code": number,"communication_channel": string | null,"contract_end": string | null,"contract_start": string | null,"created_at": string,"created_by": string | null,"deleted_at": string | null,"document": string | null,"id": string,"import_id": string | null,"legal_name": string | null,"media_budget_cents": number | null,"monthly_fee_cents": number | null,"name": string,"notes": string | null,"onboarding_completed_at": string | null,"onboarding_legacy": boolean,"organization_id": string,"owner_id": string | null,"payment_method": string | null,"renewal_date": string | null,"scope_text": string | null,"segment": string | null,"status": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code": number,"communication_channel"?: string | null,"contract_end"?: string | null,"contract_start"?: string | null,"created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"document"?: string | null,"id"?: string,"import_id"?: string | null,"legal_name"?: string | null,"media_budget_cents"?: number | null,"monthly_fee_cents"?: number | null,"name": string,"notes"?: string | null,"onboarding_completed_at"?: string | null,"onboarding_legacy"?: boolean,"organization_id": string,"owner_id"?: string | null,"payment_method"?: string | null,"renewal_date"?: string | null,"scope_text"?: string | null,"segment"?: string | null,"status"?: string,"updated_at"?: string
                  }
                  Update: {
                    "code"?: number,"communication_channel"?: string | null,"contract_end"?: string | null,"contract_start"?: string | null,"created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"document"?: string | null,"id"?: string,"import_id"?: string | null,"legal_name"?: string | null,"media_budget_cents"?: number | null,"monthly_fee_cents"?: number | null,"name"?: string,"notes"?: string | null,"onboarding_completed_at"?: string | null,"onboarding_legacy"?: boolean,"organization_id"?: string,"owner_id"?: string | null,"payment_method"?: string | null,"renewal_date"?: string | null,"scope_text"?: string | null,"segment"?: string | null,"status"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "clients_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "clients_import_id_fkey"
      columns: ["import_id"]
isOneToOne: false
      referencedRelation: "client_imports"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "clients_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "clients_owner_id_fkey"
      columns: ["owner_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"commercial_handoffs": {
                  Row: {
                    "client_id": string,"closed_on": string,"contract_months": number | null,"created_at": string,"created_by": string | null,"id": string,"monthly_fee_cents": number | null,"notes": string | null,"payment_method": string | null,"setup_fee_cents": number | null,"sold_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"closed_on"?: string,"contract_months"?: number | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"monthly_fee_cents"?: number | null,"notes"?: string | null,"payment_method"?: string | null,"setup_fee_cents"?: number | null,"sold_by"?: string | null
                  }
                  Update: {
                    "client_id"?: string,"closed_on"?: string,"contract_months"?: number | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"monthly_fee_cents"?: number | null,"notes"?: string | null,"payment_method"?: string | null,"setup_fee_cents"?: number | null,"sold_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "commercial_handoffs_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "commercial_handoffs_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "commercial_handoffs_sold_by_fkey"
      columns: ["sold_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"creative_ads": {
                  Row: {
                    "ad_id": string,"excluded": boolean,"library_id": string,"linked_at": string,"linked_by": string | null,"source": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ad_id": string,"excluded"?: boolean,"library_id": string,"linked_at"?: string,"linked_by"?: string | null,"source": string
                  }
                  Update: {
                    "ad_id"?: string,"excluded"?: boolean,"library_id"?: string,"linked_at"?: string,"linked_by"?: string | null,"source"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "creative_ads_ad_id_fkey"
      columns: ["ad_id"]
isOneToOne: false
      referencedRelation: "ads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "creative_ads_library_id_fkey"
      columns: ["library_id"]
isOneToOne: false
      referencedRelation: "creative_library"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "creative_ads_linked_by_fkey"
      columns: ["linked_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"creative_library": {
                  Row: {
                    "ad_ref": string | null,"angle": string,"approved_at": string,"campaign": string,"client_id": string,"delivery_id": string | null,"description": string | null,"format": string,"headline": string | null,"id": string,"primary_text": string | null,"ref_number": number,"status": string,"task_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ad_ref"?: string | null,"angle": string,"approved_at"?: string,"campaign": string,"client_id": string,"delivery_id"?: string | null,"description"?: string | null,"format": string,"headline"?: string | null,"id"?: string,"primary_text"?: string | null,"ref_number"?: never,"status"?: string,"task_id": string,"updated_at"?: string
                  }
                  Update: {
                    "ad_ref"?: string | null,"angle"?: string,"approved_at"?: string,"campaign"?: string,"client_id"?: string,"delivery_id"?: string | null,"description"?: string | null,"format"?: string,"headline"?: string | null,"id"?: string,"primary_text"?: string | null,"ref_number"?: never,"status"?: string,"task_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "creative_library_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "creative_library_delivery_id_fkey"
      columns: ["delivery_id"]
isOneToOne: false
      referencedRelation: "task_deliveries"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "creative_library_task_id_fkey"
      columns: ["task_id"]
isOneToOne: true
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"creative_requests": {
                  Row: {
                    "angle": string,"audience": string,"campaign": string,"client_id": string,"copy_suggestion": string | null,"created_at": string,"cta": string,"format": string,"notes": string | null,"objective": string,"quantity": number,"reference_links": (string)[],"requested_by": string | null,"source_ad_ref": string | null,"task_id": string,"variations": number
                  }
                  ComputedFields: never
                  Insert: {
                    "angle": string,"audience": string,"campaign": string,"client_id": string,"copy_suggestion"?: string | null,"created_at"?: string,"cta": string,"format": string,"notes"?: string | null,"objective": string,"quantity"?: number,"reference_links"?: (string)[],"requested_by"?: string | null,"source_ad_ref"?: string | null,"task_id": string,"variations"?: number
                  }
                  Update: {
                    "angle"?: string,"audience"?: string,"campaign"?: string,"client_id"?: string,"copy_suggestion"?: string | null,"created_at"?: string,"cta"?: string,"format"?: string,"notes"?: string | null,"objective"?: string,"quantity"?: number,"reference_links"?: (string)[],"requested_by"?: string | null,"source_ad_ref"?: string | null,"task_id"?: string,"variations"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "creative_requests_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "creative_requests_requested_by_fkey"
      columns: ["requested_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "creative_requests_task_id_fkey"
      columns: ["task_id"]
isOneToOne: true
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"delivery_assets": {
                  Row: {
                    "delivery_id": string,"id": string,"kind": string,"mime_type": string | null,"name": string,"size_bytes": number | null,"storage_path": string | null,"url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "delivery_id": string,"id"?: string,"kind": string,"mime_type"?: string | null,"name": string,"size_bytes"?: number | null,"storage_path"?: string | null,"url"?: string | null
                  }
                  Update: {
                    "delivery_id"?: string,"id"?: string,"kind"?: string,"mime_type"?: string | null,"name"?: string,"size_bytes"?: number | null,"storage_path"?: string | null,"url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "delivery_assets_delivery_id_fkey"
      columns: ["delivery_id"]
isOneToOne: false
      referencedRelation: "task_deliveries"
      referencedColumns: ["id"]
    }
                  ]
                },"delivery_comments": {
                  Row: {
                    "author_id": string,"body": string,"created_at": string,"delivery_id": string,"id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string,"body": string,"created_at"?: string,"delivery_id": string,"id"?: string
                  }
                  Update: {
                    "author_id"?: string,"body"?: string,"created_at"?: string,"delivery_id"?: string,"id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "delivery_comments_author_id_fkey"
      columns: ["author_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "delivery_comments_delivery_id_fkey"
      columns: ["delivery_id"]
isOneToOne: false
      referencedRelation: "task_deliveries"
      referencedColumns: ["id"]
    }
                  ]
                },"drive_folders": {
                  Row: {
                    "client_id": string,"connection_id": string,"created_at": string,"folder_id": string,"organization_id": string,"path": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"connection_id": string,"created_at"?: string,"folder_id": string,"organization_id": string,"path": string
                  }
                  Update: {
                    "client_id"?: string,"connection_id"?: string,"created_at"?: string,"folder_id"?: string,"organization_id"?: string,"path"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "drive_folders_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "drive_folders_connection_id_fkey"
      columns: ["connection_id"]
isOneToOne: false
      referencedRelation: "integration_connections"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "drive_folders_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"google_calendar_items": {
                  Row: {
                    "all_day": boolean,"connection_id": string,"ends_at": string,"google_event_id": string,"google_updated_at": string | null,"html_link": string | null,"id": string,"location": string | null,"meet_url": string | null,"organization_id": string,"profile_id": string,"starts_at": string,"synced_at": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "all_day"?: boolean,"connection_id": string,"ends_at": string,"google_event_id": string,"google_updated_at"?: string | null,"html_link"?: string | null,"id"?: string,"location"?: string | null,"meet_url"?: string | null,"organization_id": string,"profile_id": string,"starts_at": string,"synced_at"?: string,"title": string
                  }
                  Update: {
                    "all_day"?: boolean,"connection_id"?: string,"ends_at"?: string,"google_event_id"?: string,"google_updated_at"?: string | null,"html_link"?: string | null,"id"?: string,"location"?: string | null,"meet_url"?: string | null,"organization_id"?: string,"profile_id"?: string,"starts_at"?: string,"synced_at"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "google_calendar_items_connection_id_fkey"
      columns: ["connection_id"]
isOneToOne: false
      referencedRelation: "integration_connections"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "google_calendar_items_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "google_calendar_items_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"handoff_promises": {
                  Row: {
                    "client_id": string,"created_at": string,"description": string,"done_at": string | null,"done_by": string | null,"due_at": string,"handoff_id": string | null,"id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"created_at"?: string,"description": string,"done_at"?: string | null,"done_by"?: string | null,"due_at": string,"handoff_id"?: string | null,"id"?: string
                  }
                  Update: {
                    "client_id"?: string,"created_at"?: string,"description"?: string,"done_at"?: string | null,"done_by"?: string | null,"due_at"?: string,"handoff_id"?: string | null,"id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "handoff_promises_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "handoff_promises_done_by_fkey"
      columns: ["done_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "handoff_promises_handoff_id_fkey"
      columns: ["handoff_id"]
isOneToOne: false
      referencedRelation: "commercial_handoffs"
      referencedColumns: ["id"]
    }
                  ]
                },"integration_connections": {
                  Row: {
                    "account_email": string | null,"account_name": string | null,"accounts_synced_at": string | null,"client_id": string | null,"connected_by": string | null,"created_at": string,"expires_at": string | null,"external_user_id": string | null,"id": string,"last_checked_at": string | null,"last_error": string | null,"last_synced_at": string | null,"method": string,"organization_id": string,"owner_kind": string,"profile_id": string | null,"provider": string,"purpose": string,"refresh_token_enc": string | null,"resource_id": string | null,"scopes": (string)[],"status": string,"sync_token": string | null,"token_enc": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "account_email"?: string | null,"account_name"?: string | null,"accounts_synced_at"?: string | null,"client_id"?: string | null,"connected_by"?: string | null,"created_at"?: string,"expires_at"?: string | null,"external_user_id"?: string | null,"id"?: string,"last_checked_at"?: string | null,"last_error"?: string | null,"last_synced_at"?: string | null,"method"?: string,"organization_id": string,"owner_kind": string,"profile_id"?: string | null,"provider": string,"purpose": string,"refresh_token_enc"?: string | null,"resource_id"?: string | null,"scopes"?: (string)[],"status"?: string,"sync_token"?: string | null,"token_enc": string,"updated_at"?: string
                  }
                  Update: {
                    "account_email"?: string | null,"account_name"?: string | null,"accounts_synced_at"?: string | null,"client_id"?: string | null,"connected_by"?: string | null,"created_at"?: string,"expires_at"?: string | null,"external_user_id"?: string | null,"id"?: string,"last_checked_at"?: string | null,"last_error"?: string | null,"last_synced_at"?: string | null,"method"?: string,"organization_id"?: string,"owner_kind"?: string,"profile_id"?: string | null,"provider"?: string,"purpose"?: string,"refresh_token_enc"?: string | null,"resource_id"?: string | null,"scopes"?: (string)[],"status"?: string,"sync_token"?: string | null,"token_enc"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "integration_connections_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "integration_connections_connected_by_fkey"
      columns: ["connected_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "integration_connections_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "integration_connections_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"invitations": {
                  Row: {
                    "accepted_at": string | null,"cancelled_at": string | null,"cancelled_by": string | null,"client_ids": (string)[],"created_at": string,"email": string,"expires_at": string,"full_name": string,"id": string,"invited_by": string | null,"last_sent_at": string,"organization_id": string,"portal_client_id": string | null,"role_id": string | null,"sector_ids": (string)[],"send_count": number,"status": Database["public"]['Enums']["invitation_status"],"token_hash": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string | null,"cancelled_at"?: string | null,"cancelled_by"?: string | null,"client_ids"?: (string)[],"created_at"?: string,"email": string,"expires_at"?: string,"full_name"?: string,"id"?: string,"invited_by"?: string | null,"last_sent_at"?: string,"organization_id": string,"portal_client_id"?: string | null,"role_id"?: string | null,"sector_ids"?: (string)[],"send_count"?: number,"status"?: Database["public"]['Enums']["invitation_status"],"token_hash": string,"user_id"?: string | null
                  }
                  Update: {
                    "accepted_at"?: string | null,"cancelled_at"?: string | null,"cancelled_by"?: string | null,"client_ids"?: (string)[],"created_at"?: string,"email"?: string,"expires_at"?: string,"full_name"?: string,"id"?: string,"invited_by"?: string | null,"last_sent_at"?: string,"organization_id"?: string,"portal_client_id"?: string | null,"role_id"?: string | null,"sector_ids"?: (string)[],"send_count"?: number,"status"?: Database["public"]['Enums']["invitation_status"],"token_hash"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "invitations_invited_by_fkey"
      columns: ["invited_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invitations_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invitations_portal_client_id_fkey"
      columns: ["portal_client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invitations_role_id_fkey"
      columns: ["role_id"]
isOneToOne: false
      referencedRelation: "roles"
      referencedColumns: ["id"]
    }
                  ]
                },"lead_activities": {
                  Row: {
                    "auto_message": string | null,"body": string,"created_at": string,"created_by": string | null,"done_at": string | null,"due_at": string | null,"enrollment_id": string | null,"held_due_at": string | null,"id": string,"kind": string,"lead_id": string,"send_error": string | null,"sent_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "auto_message"?: string | null,"body": string,"created_at"?: string,"created_by"?: string | null,"done_at"?: string | null,"due_at"?: string | null,"enrollment_id"?: string | null,"held_due_at"?: string | null,"id"?: string,"kind": string,"lead_id": string,"send_error"?: string | null,"sent_at"?: string | null
                  }
                  Update: {
                    "auto_message"?: string | null,"body"?: string,"created_at"?: string,"created_by"?: string | null,"done_at"?: string | null,"due_at"?: string | null,"enrollment_id"?: string | null,"held_due_at"?: string | null,"id"?: string,"kind"?: string,"lead_id"?: string,"send_error"?: string | null,"sent_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "lead_activities_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lead_activities_enrollment_id_fkey"
      columns: ["enrollment_id"]
isOneToOne: false
      referencedRelation: "cadence_enrollments"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lead_activities_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    }
                  ]
                },"lead_imports": {
                  Row: {
                    "created_at": string,"created_by": string | null,"duplicates": number,"file_name": string,"id": string,"organization_id": string,"row_count": number,"undone_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"duplicates"?: number,"file_name": string,"id"?: string,"organization_id"?: string,"row_count"?: number,"undone_at"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"duplicates"?: number,"file_name"?: string,"id"?: string,"organization_id"?: string,"row_count"?: number,"undone_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "lead_imports_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lead_imports_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"lead_review_links": {
                  Row: {
                    "client_id": string,"created_at": string,"created_by": string | null,"id": string,"last_used_at": string | null,"revoked_at": string | null,"token_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"last_used_at"?: string | null,"revoked_at"?: string | null,"token_hash": string
                  }
                  Update: {
                    "client_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"last_used_at"?: string | null,"revoked_at"?: string | null,"token_hash"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lead_review_links_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lead_review_links_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"leads": {
                  Row: {
                    "company": string | null,"created_at": string,"created_by": string | null,"email": string | null,"id": string,"import_id": string | null,"lost_at": string | null,"lost_reason": string | null,"name": string,"notes": string | null,"opt_out_at": string | null,"opt_out_note": string | null,"organization_id": string,"owner_id": string | null,"phone": string | null,"pipeline_id": string,"source": string,"stage_changed_at": string,"stage_id": string,"updated_at": string,"utm_campaign": string | null,"utm_content": string | null,"utm_medium": string | null,"utm_source": string | null,"utm_term": string | null,"value_cents": number | null,"won_at": string | null,"won_client_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "company"?: string | null,"created_at"?: string,"created_by"?: string | null,"email"?: string | null,"id"?: string,"import_id"?: string | null,"lost_at"?: string | null,"lost_reason"?: string | null,"name": string,"notes"?: string | null,"opt_out_at"?: string | null,"opt_out_note"?: string | null,"organization_id"?: string,"owner_id"?: string | null,"phone"?: string | null,"pipeline_id": string,"source"?: string,"stage_changed_at"?: string,"stage_id": string,"updated_at"?: string,"utm_campaign"?: string | null,"utm_content"?: string | null,"utm_medium"?: string | null,"utm_source"?: string | null,"utm_term"?: string | null,"value_cents"?: number | null,"won_at"?: string | null,"won_client_id"?: string | null
                  }
                  Update: {
                    "company"?: string | null,"created_at"?: string,"created_by"?: string | null,"email"?: string | null,"id"?: string,"import_id"?: string | null,"lost_at"?: string | null,"lost_reason"?: string | null,"name"?: string,"notes"?: string | null,"opt_out_at"?: string | null,"opt_out_note"?: string | null,"organization_id"?: string,"owner_id"?: string | null,"phone"?: string | null,"pipeline_id"?: string,"source"?: string,"stage_changed_at"?: string,"stage_id"?: string,"updated_at"?: string,"utm_campaign"?: string | null,"utm_content"?: string | null,"utm_medium"?: string | null,"utm_source"?: string | null,"utm_term"?: string | null,"value_cents"?: number | null,"won_at"?: string | null,"won_client_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "leads_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leads_import_id_fkey"
      columns: ["import_id"]
isOneToOne: false
      referencedRelation: "lead_imports"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leads_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leads_owner_id_fkey"
      columns: ["owner_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leads_pipeline_id_fkey"
      columns: ["pipeline_id"]
isOneToOne: false
      referencedRelation: "pipelines"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leads_stage_id_fkey"
      columns: ["stage_id"]
isOneToOne: false
      referencedRelation: "pipeline_stages"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leads_won_client_id_fkey"
      columns: ["won_client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    }
                  ]
                },"marketing_dates": {
                  Row: {
                    "brief": Json | null,"client_id": string,"created_at": string,"created_by": string | null,"id": string,"kind": string,"lead_days": number,"notes": string | null,"on_date": string,"organization_id": string,"request_error": string | null,"request_task_id": string | null,"requested_at": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "brief"?: Json | null,"client_id": string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"kind"?: string,"lead_days"?: number,"notes"?: string | null,"on_date": string,"organization_id": string,"request_error"?: string | null,"request_task_id"?: string | null,"requested_at"?: string | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "brief"?: Json | null,"client_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"kind"?: string,"lead_days"?: number,"notes"?: string | null,"on_date"?: string,"organization_id"?: string,"request_error"?: string | null,"request_task_id"?: string | null,"requested_at"?: string | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "marketing_dates_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "marketing_dates_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "marketing_dates_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "marketing_dates_request_task_id_fkey"
      columns: ["request_task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"naming_conventions": {
                  Row: {
                    "ad": string,"adset": string,"campaign": string,"organization_id": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "ad"?: string,"adset"?: string,"campaign"?: string,"organization_id": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "ad"?: string,"adset"?: string,"campaign"?: string,"organization_id"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "naming_conventions_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: true
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "naming_conventions_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"notification_preferences": {
                  Row: {
                    "in_app": boolean,"kind": string,"push": boolean,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "in_app"?: boolean,"kind": string,"push"?: boolean,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "in_app"?: boolean,"kind"?: string,"push"?: boolean,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notification_preferences_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"notifications": {
                  Row: {
                    "actor_id": string | null,"body": string | null,"created_at": string,"dedupe_key": string | null,"href": string | null,"id": string,"kind": string,"organization_id": string,"push_status": string,"read_at": string | null,"title": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id"?: string | null,"body"?: string | null,"created_at"?: string,"dedupe_key"?: string | null,"href"?: string | null,"id"?: string,"kind": string,"organization_id": string,"push_status"?: string,"read_at"?: string | null,"title": string,"user_id": string
                  }
                  Update: {
                    "actor_id"?: string | null,"body"?: string | null,"created_at"?: string,"dedupe_key"?: string | null,"href"?: string | null,"id"?: string,"kind"?: string,"organization_id"?: string,"push_status"?: string,"read_at"?: string | null,"title"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notifications_actor_id_fkey"
      columns: ["actor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notifications_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notifications_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"onboarding_checklist_items": {
                  Row: {
                    "assignee_id": string | null,"client_id": string,"created_at": string,"done_at": string | null,"done_by": string | null,"due_at": string | null,"guidance": string | null,"id": string,"milestone": string | null,"position": number,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "assignee_id"?: string | null,"client_id": string,"created_at"?: string,"done_at"?: string | null,"done_by"?: string | null,"due_at"?: string | null,"guidance"?: string | null,"id"?: string,"milestone"?: string | null,"position"?: number,"title": string
                  }
                  Update: {
                    "assignee_id"?: string | null,"client_id"?: string,"created_at"?: string,"done_at"?: string | null,"done_by"?: string | null,"due_at"?: string | null,"guidance"?: string | null,"id"?: string,"milestone"?: string | null,"position"?: number,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "onboarding_checklist_items_assignee_id_fkey"
      columns: ["assignee_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "onboarding_checklist_items_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "onboarding_checklist_items_done_by_fkey"
      columns: ["done_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"onboarding_checklist_templates": {
                  Row: {
                    "created_at": string,"day_kind": string,"default_sector_id": string | null,"due_days": number,"guidance": string | null,"id": string,"is_active": boolean,"milestone": string | null,"organization_id": string,"position": number,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"day_kind"?: string,"default_sector_id"?: string | null,"due_days"?: number,"guidance"?: string | null,"id"?: string,"is_active"?: boolean,"milestone"?: string | null,"organization_id": string,"position"?: number,"title": string
                  }
                  Update: {
                    "created_at"?: string,"day_kind"?: string,"default_sector_id"?: string | null,"due_days"?: number,"guidance"?: string | null,"id"?: string,"is_active"?: boolean,"milestone"?: string | null,"organization_id"?: string,"position"?: number,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "onboarding_checklist_templates_default_sector_id_fkey"
      columns: ["default_sector_id"]
isOneToOne: false
      referencedRelation: "sectors"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "onboarding_checklist_templates_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"onboarding_forms": {
                  Row: {
                    "created_at": string,"created_by": string | null,"id": string,"is_current": boolean,"organization_id": string,"sections": NonNullable<Json>,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"is_current"?: boolean,"organization_id": string,"sections": NonNullable<Json>,"version": number
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"is_current"?: boolean,"organization_id"?: string,"sections"?: NonNullable<Json>,"version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "onboarding_forms_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "onboarding_forms_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"organizations": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"settings": NonNullable<Json>,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"settings"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"settings"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"permissions": {
                  Row: {
                    "description": string,"key": string,"label": string,"module": string,"position": number,"scoped": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "description"?: string,"key": string,"label": string,"module": string,"position"?: number,"scoped"?: boolean
                  }
                  Update: {
                    "description"?: string,"key"?: string,"label"?: string,"module"?: string,"position"?: number,"scoped"?: boolean
                  }
                  Relationships: [
                    
                  ]
                },"pipeline_stages": {
                  Row: {
                    "color": string,"id": string,"kind": string,"name": string,"pipeline_id": string,"position": number,"sla_days": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: string,"id"?: string,"kind"?: string,"name": string,"pipeline_id": string,"position": number,"sla_days"?: number | null
                  }
                  Update: {
                    "color"?: string,"id"?: string,"kind"?: string,"name"?: string,"pipeline_id"?: string,"position"?: number,"sla_days"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "pipeline_stages_pipeline_id_fkey"
      columns: ["pipeline_id"]
isOneToOne: false
      referencedRelation: "pipelines"
      referencedColumns: ["id"]
    }
                  ]
                },"pipelines": {
                  Row: {
                    "created_at": string,"id": string,"is_default": boolean,"name": string,"organization_id": string,"position": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"is_default"?: boolean,"name": string,"organization_id"?: string,"position"?: number
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"is_default"?: boolean,"name"?: string,"organization_id"?: string,"position"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "pipelines_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"playbook_runs": {
                  Row: {
                    "client_id": string,"created_at": string,"created_by": string | null,"id": string,"playbook_id": string | null,"playbook_name": string,"start_on": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"playbook_id"?: string | null,"playbook_name": string,"start_on": string
                  }
                  Update: {
                    "client_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"playbook_id"?: string | null,"playbook_name"?: string,"start_on"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "playbook_runs_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "playbook_runs_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "playbook_runs_playbook_id_fkey"
      columns: ["playbook_id"]
isOneToOne: false
      referencedRelation: "playbooks"
      referencedColumns: ["id"]
    }
                  ]
                },"playbook_steps": {
                  Row: {
                    "day_kind": string,"guidance": string | null,"id": string,"milestone": string | null,"offset_days": number,"playbook_id": string,"position": number,"sector_id": string | null,"task_type": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "day_kind"?: string,"guidance"?: string | null,"id"?: string,"milestone"?: string | null,"offset_days"?: number,"playbook_id": string,"position": number,"sector_id"?: string | null,"task_type"?: string,"title": string
                  }
                  Update: {
                    "day_kind"?: string,"guidance"?: string | null,"id"?: string,"milestone"?: string | null,"offset_days"?: number,"playbook_id"?: string,"position"?: number,"sector_id"?: string | null,"task_type"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "playbook_steps_playbook_id_fkey"
      columns: ["playbook_id"]
isOneToOne: false
      referencedRelation: "playbooks"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "playbook_steps_sector_id_fkey"
      columns: ["sector_id"]
isOneToOne: false
      referencedRelation: "sectors"
      referencedColumns: ["id"]
    }
                  ]
                },"playbooks": {
                  Row: {
                    "area": string,"created_at": string,"created_by": string | null,"description": string | null,"id": string,"is_active": boolean,"name": string,"organization_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "area"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"id"?: string,"is_active"?: boolean,"name": string,"organization_id"?: string,"updated_at"?: string
                  }
                  Update: {
                    "area"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"id"?: string,"is_active"?: boolean,"name"?: string,"organization_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "playbooks_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "playbooks_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"post_schedules": {
                  Row: {
                    "attempts": number,"caption": string,"client_id": string,"container_id": string | null,"created_at": string,"created_by": string | null,"deleted_at": string | null,"deleted_by": string | null,"error": string | null,"external_id": string | null,"format": string,"id": string,"images": (string)[],"organization_id": string,"permalink": string | null,"profile_id": string,"published_at": string | null,"scheduled_at": string,"status": string,"task_id": string | null,"updated_at": string,"video_drive_id": string | null,"video_path": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "attempts"?: number,"caption"?: string,"client_id": string,"container_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"deleted_by"?: string | null,"error"?: string | null,"external_id"?: string | null,"format": string,"id"?: string,"images"?: (string)[],"organization_id": string,"permalink"?: string | null,"profile_id": string,"published_at"?: string | null,"scheduled_at": string,"status"?: string,"task_id"?: string | null,"updated_at"?: string,"video_drive_id"?: string | null,"video_path"?: string | null
                  }
                  Update: {
                    "attempts"?: number,"caption"?: string,"client_id"?: string,"container_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"deleted_by"?: string | null,"error"?: string | null,"external_id"?: string | null,"format"?: string,"id"?: string,"images"?: (string)[],"organization_id"?: string,"permalink"?: string | null,"profile_id"?: string,"published_at"?: string | null,"scheduled_at"?: string,"status"?: string,"task_id"?: string | null,"updated_at"?: string,"video_drive_id"?: string | null,"video_path"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "post_schedules_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "post_schedules_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "post_schedules_deleted_by_fkey"
      columns: ["deleted_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "post_schedules_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "post_schedules_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "social_profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "post_schedules_task_id_fkey"
      columns: ["task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"privacy_consents": {
                  Row: {
                    "accepted_at": string,"profile_id": string,"version": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string,"profile_id": string,"version": string
                  }
                  Update: {
                    "accepted_at"?: string,"profile_id"?: string,"version"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "privacy_consents_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"privacy_requests": {
                  Row: {
                    "created_at": string,"details": string | null,"due_on": string,"id": string,"kind": string,"organization_id": string,"profile_id": string,"resolved_at": string | null,"resolved_by": string | null,"response": string | null,"status": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"details"?: string | null,"due_on"?: string,"id"?: string,"kind": string,"organization_id"?: string,"profile_id"?: string,"resolved_at"?: string | null,"resolved_by"?: string | null,"response"?: string | null,"status"?: string
                  }
                  Update: {
                    "created_at"?: string,"details"?: string | null,"due_on"?: string,"id"?: string,"kind"?: string,"organization_id"?: string,"profile_id"?: string,"resolved_at"?: string | null,"resolved_by"?: string | null,"response"?: string | null,"status"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "privacy_requests_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "privacy_requests_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "privacy_requests_resolved_by_fkey"
      columns: ["resolved_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"privacy_settings": {
                  Row: {
                    "address": string | null,"cnpj": string | null,"dpo_email": string | null,"dpo_name": string | null,"legal_name": string | null,"organization_id": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"cnpj"?: string | null,"dpo_email"?: string | null,"dpo_name"?: string | null,"legal_name"?: string | null,"organization_id": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "address"?: string | null,"cnpj"?: string | null,"dpo_email"?: string | null,"dpo_name"?: string | null,"legal_name"?: string | null,"organization_id"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "privacy_settings_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: true
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "privacy_settings_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"profile_sectors": {
                  Row: {
                    "created_at": string,"is_lead": boolean,"profile_id": string,"sector_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"is_lead"?: boolean,"profile_id": string,"sector_id": string
                  }
                  Update: {
                    "created_at"?: string,"is_lead"?: boolean,"profile_id"?: string,"sector_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "profile_sectors_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "profile_sectors_sector_id_fkey"
      columns: ["sector_id"]
isOneToOne: false
      referencedRelation: "sectors"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_path": string | null,"created_at": string,"deactivated_at": string | null,"email": string,"full_name": string,"id": string,"is_active": boolean,"job_title": string | null,"last_seen_at": string | null,"organization_id": string,"phone_e164": string | null,"portal_client_id": string | null,"preferences": NonNullable<Json>,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_path"?: string | null,"created_at"?: string,"deactivated_at"?: string | null,"email": string,"full_name"?: string,"id": string,"is_active"?: boolean,"job_title"?: string | null,"last_seen_at"?: string | null,"organization_id": string,"phone_e164"?: string | null,"portal_client_id"?: string | null,"preferences"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Update: {
                    "avatar_path"?: string | null,"created_at"?: string,"deactivated_at"?: string | null,"email"?: string,"full_name"?: string,"id"?: string,"is_active"?: boolean,"job_title"?: string | null,"last_seen_at"?: string | null,"organization_id"?: string,"phone_e164"?: string | null,"portal_client_id"?: string | null,"preferences"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "profiles_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "profiles_portal_client_id_fkey"
      columns: ["portal_client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    }
                  ]
                },"proposal_template_versions": {
                  Row: {
                    "blocks": NonNullable<Json>,"created_at": string,"created_by": string | null,"name": string,"template_id": string,"validity_days": number,"version": number,"whatsapp_message": string
                  }
                  ComputedFields: never
                  Insert: {
                    "blocks": NonNullable<Json>,"created_at"?: string,"created_by"?: string | null,"name": string,"template_id": string,"validity_days": number,"version": number,"whatsapp_message": string
                  }
                  Update: {
                    "blocks"?: NonNullable<Json>,"created_at"?: string,"created_by"?: string | null,"name"?: string,"template_id"?: string,"validity_days"?: number,"version"?: number,"whatsapp_message"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "proposal_template_versions_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "proposal_template_versions_template_id_fkey"
      columns: ["template_id"]
isOneToOne: false
      referencedRelation: "proposal_templates"
      referencedColumns: ["id"]
    }
                  ]
                },"proposal_templates": {
                  Row: {
                    "archived_at": string | null,"blocks": NonNullable<Json>,"created_at": string,"created_by": string | null,"id": string,"is_default": boolean,"name": string,"organization_id": string,"updated_at": string,"updated_by": string | null,"validity_days": number,"version": number,"whatsapp_message": string
                  }
                  ComputedFields: never
                  Insert: {
                    "archived_at"?: string | null,"blocks"?: NonNullable<Json>,"created_at"?: string,"created_by"?: string | null,"id"?: string,"is_default"?: boolean,"name": string,"organization_id"?: string,"updated_at"?: string,"updated_by"?: string | null,"validity_days"?: number,"version"?: number,"whatsapp_message"?: string
                  }
                  Update: {
                    "archived_at"?: string | null,"blocks"?: NonNullable<Json>,"created_at"?: string,"created_by"?: string | null,"id"?: string,"is_default"?: boolean,"name"?: string,"organization_id"?: string,"updated_at"?: string,"updated_by"?: string | null,"validity_days"?: number,"version"?: number,"whatsapp_message"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "proposal_templates_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "proposal_templates_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "proposal_templates_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"proposal_versions": {
                  Row: {
                    "created_at": string,"created_by": string | null,"monthly_cents": number,"one_time_cents": number,"proposal_id": string,"snapshot": NonNullable<Json>,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"monthly_cents": number,"one_time_cents": number,"proposal_id": string,"snapshot": NonNullable<Json>,"version": number
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"monthly_cents"?: number,"one_time_cents"?: number,"proposal_id"?: string,"snapshot"?: NonNullable<Json>,"version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "proposal_versions_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "proposal_versions_proposal_id_fkey"
      columns: ["proposal_id"]
isOneToOne: false
      referencedRelation: "proposals"
      referencedColumns: ["id"]
    }
                  ]
                },"proposal_views": {
                  Row: {
                    "id": number,"ip": string | null,"proposal_id": string,"user_agent": string | null,"version": number | null,"viewed_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: never,"ip"?: string | null,"proposal_id": string,"user_agent"?: string | null,"version"?: number | null,"viewed_at"?: string
                  }
                  Update: {
                    "id"?: never,"ip"?: string | null,"proposal_id"?: string,"user_agent"?: string | null,"version"?: number | null,"viewed_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "proposal_views_proposal_id_fkey"
      columns: ["proposal_id"]
isOneToOne: false
      referencedRelation: "proposals"
      referencedColumns: ["id"]
    }
                  ]
                },"proposals": {
                  Row: {
                    "accepted_at": string | null,"accepted_ip": string | null,"accepted_name": string | null,"client_name": string,"contact_email": string | null,"contact_name": string,"contact_phone": string | null,"created_at": string,"created_by": string | null,"expired_at": string | null,"first_viewed_at": string | null,"id": string,"items": NonNullable<Json>,"last_viewed_at": string | null,"lead_id": string,"monthly_cents": number,"notes": string,"number": number,"one_time_cents": number,"organization_id": string,"owner_id": string | null,"payment_terms": string,"public_token": string,"refused_at": string | null,"refused_reason": string | null,"sent_at": string | null,"sent_version": number | null,"status": string,"template_id": string | null,"updated_at": string,"valid_until": string,"version": number,"view_count": number
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string | null,"accepted_ip"?: string | null,"accepted_name"?: string | null,"client_name": string,"contact_email"?: string | null,"contact_name"?: string,"contact_phone"?: string | null,"created_at"?: string,"created_by"?: string | null,"expired_at"?: string | null,"first_viewed_at"?: string | null,"id"?: string,"items"?: NonNullable<Json>,"last_viewed_at"?: string | null,"lead_id": string,"monthly_cents"?: number,"notes"?: string,"number": number,"one_time_cents"?: number,"organization_id": string,"owner_id"?: string | null,"payment_terms"?: string,"public_token"?: string,"refused_at"?: string | null,"refused_reason"?: string | null,"sent_at"?: string | null,"sent_version"?: number | null,"status"?: string,"template_id"?: string | null,"updated_at"?: string,"valid_until": string,"version"?: number,"view_count"?: number
                  }
                  Update: {
                    "accepted_at"?: string | null,"accepted_ip"?: string | null,"accepted_name"?: string | null,"client_name"?: string,"contact_email"?: string | null,"contact_name"?: string,"contact_phone"?: string | null,"created_at"?: string,"created_by"?: string | null,"expired_at"?: string | null,"first_viewed_at"?: string | null,"id"?: string,"items"?: NonNullable<Json>,"last_viewed_at"?: string | null,"lead_id"?: string,"monthly_cents"?: number,"notes"?: string,"number"?: number,"one_time_cents"?: number,"organization_id"?: string,"owner_id"?: string | null,"payment_terms"?: string,"public_token"?: string,"refused_at"?: string | null,"refused_reason"?: string | null,"sent_at"?: string | null,"sent_version"?: number | null,"status"?: string,"template_id"?: string | null,"updated_at"?: string,"valid_until"?: string,"version"?: number,"view_count"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "proposals_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "proposals_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "proposals_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "proposals_owner_id_fkey"
      columns: ["owner_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "proposals_template_id_fkey"
      columns: ["template_id"]
isOneToOne: false
      referencedRelation: "proposal_templates"
      referencedColumns: ["id"]
    }
                  ]
                },"prospect_places": {
                  Row: {
                    "imported_at": string,"imported_by": string | null,"lead_import_id": string | null,"name": string,"organization_id": string,"place_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "imported_at"?: string,"imported_by"?: string | null,"lead_import_id"?: string | null,"name": string,"organization_id"?: string,"place_id": string
                  }
                  Update: {
                    "imported_at"?: string,"imported_by"?: string | null,"lead_import_id"?: string | null,"name"?: string,"organization_id"?: string,"place_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "prospect_places_imported_by_fkey"
      columns: ["imported_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "prospect_places_lead_import_id_fkey"
      columns: ["lead_import_id"]
isOneToOne: false
      referencedRelation: "lead_imports"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "prospect_places_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"prospect_searches": {
                  Row: {
                    "city": string,"created_at": string,"created_by": string | null,"id": string,"organization_id": string,"pages": number,"query": string,"result_count": number,"uf": string
                  }
                  ComputedFields: never
                  Insert: {
                    "city": string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"organization_id"?: string,"pages"?: number,"query": string,"result_count"?: number,"uf": string
                  }
                  Update: {
                    "city"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"organization_id"?: string,"pages"?: number,"query"?: string,"result_count"?: number,"uf"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "prospect_searches_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "prospect_searches_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"push_subscriptions": {
                  Row: {
                    "auth": string,"created_at": string,"endpoint": string,"id": string,"last_used_at": string | null,"p256dh": string,"user_agent": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "auth": string,"created_at"?: string,"endpoint": string,"id"?: string,"last_used_at"?: string | null,"p256dh": string,"user_agent"?: string | null,"user_id": string
                  }
                  Update: {
                    "auth"?: string,"created_at"?: string,"endpoint"?: string,"id"?: string,"last_used_at"?: string | null,"p256dh"?: string,"user_agent"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "push_subscriptions_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"recording_contents": {
                  Row: {
                    "session_id": string,"task_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "session_id": string,"task_id": string
                  }
                  Update: {
                    "session_id"?: string,"task_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recording_contents_session_id_fkey"
      columns: ["session_id"]
isOneToOne: false
      referencedRelation: "recording_sessions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recording_contents_task_id_fkey"
      columns: ["task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"recording_people": {
                  Row: {
                    "profile_id": string,"session_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "profile_id": string,"session_id": string
                  }
                  Update: {
                    "profile_id"?: string,"session_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recording_people_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recording_people_session_id_fkey"
      columns: ["session_id"]
isOneToOne: false
      referencedRelation: "recording_sessions"
      referencedColumns: ["id"]
    }
                  ]
                },"recording_sessions": {
                  Row: {
                    "client_id": string,"created_at": string,"created_by": string | null,"id": string,"location": string | null,"notes": string | null,"raw_url": string | null,"recorded_on": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"location"?: string | null,"notes"?: string | null,"raw_url"?: string | null,"recorded_on": string
                  }
                  Update: {
                    "client_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"location"?: string | null,"notes"?: string | null,"raw_url"?: string | null,"recorded_on"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recording_sessions_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recording_sessions_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"report_templates": {
                  Row: {
                    "body": string,"created_at": string,"created_by": string | null,"id": string,"is_default": boolean,"name": string,"organization_id": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"is_default"?: boolean,"name": string,"organization_id": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "body"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"is_default"?: boolean,"name"?: string,"organization_id"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "report_templates_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "report_templates_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "report_templates_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"role_permissions": {
                  Row: {
                    "permission_key": string,"role_id": string,"scope": Database["public"]['Enums']["permission_scope"]
                  }
                  ComputedFields: never
                  Insert: {
                    "permission_key": string,"role_id": string,"scope"?: Database["public"]['Enums']["permission_scope"]
                  }
                  Update: {
                    "permission_key"?: string,"role_id"?: string,"scope"?: Database["public"]['Enums']["permission_scope"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "role_permissions_permission_key_fkey"
      columns: ["permission_key"]
isOneToOne: false
      referencedRelation: "permissions"
      referencedColumns: ["key"]
    },{
      foreignKeyName: "role_permissions_role_id_fkey"
      columns: ["role_id"]
isOneToOne: false
      referencedRelation: "roles"
      referencedColumns: ["id"]
    }
                  ]
                },"roles": {
                  Row: {
                    "created_at": string,"description": string,"id": string,"is_system": boolean,"key": string,"name": string,"organization_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string,"id"?: string,"is_system"?: boolean,"key": string,"name": string,"organization_id": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"description"?: string,"id"?: string,"is_system"?: boolean,"key"?: string,"name"?: string,"organization_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "roles_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"run_milestones": {
                  Row: {
                    "done_at": string | null,"due_on": string | null,"id": string,"position": number,"run_id": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "done_at"?: string | null,"due_on"?: string | null,"id"?: string,"position": number,"run_id": string,"title": string
                  }
                  Update: {
                    "done_at"?: string | null,"due_on"?: string | null,"id"?: string,"position"?: number,"run_id"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "run_milestones_run_id_fkey"
      columns: ["run_id"]
isOneToOne: false
      referencedRelation: "playbook_runs"
      referencedColumns: ["id"]
    }
                  ]
                },"sectors": {
                  Row: {
                    "area": string,"color": string,"created_at": string,"id": string,"is_active": boolean,"key": string,"name": string,"organization_id": string,"position": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "area": string,"color"?: string,"created_at"?: string,"id"?: string,"is_active"?: boolean,"key": string,"name": string,"organization_id": string,"position"?: number,"updated_at"?: string
                  }
                  Update: {
                    "area"?: string,"color"?: string,"created_at"?: string,"id"?: string,"is_active"?: boolean,"key"?: string,"name"?: string,"organization_id"?: string,"position"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "sectors_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"service_catalog": {
                  Row: {
                    "created_at": string,"id": string,"is_active": boolean,"key": string,"name": string,"organization_id": string,"position": number,"sector_id": string | null,"tabs": (string)[],"task_type": string | null,"unit": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"is_active"?: boolean,"key": string,"name": string,"organization_id": string,"position"?: number,"sector_id"?: string | null,"tabs"?: (string)[],"task_type"?: string | null,"unit"?: string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"is_active"?: boolean,"key"?: string,"name"?: string,"organization_id"?: string,"position"?: number,"sector_id"?: string | null,"tabs"?: (string)[],"task_type"?: string | null,"unit"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "service_catalog_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "service_catalog_sector_id_fkey"
      columns: ["sector_id"]
isOneToOne: false
      referencedRelation: "sectors"
      referencedColumns: ["id"]
    }
                  ]
                },"service_offers": {
                  Row: {
                    "description": string,"organization_id": string,"price_cents": number | null,"recurrence": string,"service_id": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "description"?: string,"organization_id": string,"price_cents"?: number | null,"recurrence"?: string,"service_id": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "description"?: string,"organization_id"?: string,"price_cents"?: number | null,"recurrence"?: string,"service_id"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "service_offers_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "service_offers_service_id_fkey"
      columns: ["service_id"]
isOneToOne: true
      referencedRelation: "service_catalog"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "service_offers_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"service_routines": {
                  Row: {
                    "created_at": string,"description": string | null,"due_hour": number,"id": string,"is_active": boolean,"lead_days": number,"organization_id": string,"sector_id": string,"service_id": string,"title": string,"updated_at": string,"weekday": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string | null,"due_hour"?: number,"id"?: string,"is_active"?: boolean,"lead_days"?: number,"organization_id": string,"sector_id": string,"service_id": string,"title": string,"updated_at"?: string,"weekday": number
                  }
                  Update: {
                    "created_at"?: string,"description"?: string | null,"due_hour"?: number,"id"?: string,"is_active"?: boolean,"lead_days"?: number,"organization_id"?: string,"sector_id"?: string,"service_id"?: string,"title"?: string,"updated_at"?: string,"weekday"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "service_routines_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "service_routines_sector_id_fkey"
      columns: ["sector_id"]
isOneToOne: false
      referencedRelation: "sectors"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "service_routines_service_id_fkey"
      columns: ["service_id"]
isOneToOne: false
      referencedRelation: "service_catalog"
      referencedColumns: ["id"]
    }
                  ]
                },"social_posts": {
                  Row: {
                    "caption": string | null,"comments": number | null,"external_id": string,"image_url": string | null,"likes": number | null,"media_type": string | null,"permalink": string | null,"profile_id": string,"published_at": string,"shares": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "caption"?: string | null,"comments"?: number | null,"external_id": string,"image_url"?: string | null,"likes"?: number | null,"media_type"?: string | null,"permalink"?: string | null,"profile_id": string,"published_at": string,"shares"?: number | null
                  }
                  Update: {
                    "caption"?: string | null,"comments"?: number | null,"external_id"?: string,"image_url"?: string | null,"likes"?: number | null,"media_type"?: string | null,"permalink"?: string | null,"profile_id"?: string,"published_at"?: string,"shares"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "social_posts_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "social_profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"social_profiles": {
                  Row: {
                    "client_id": string | null,"connection_id": string | null,"external_id": string,"followers": number | null,"id": string,"last_seen_at": string,"media_count": number | null,"name": string,"organization_id": string,"page_external_id": string | null,"picture_url": string | null,"platform": string,"posts_synced_at": string | null,"sync_error": string | null,"username": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id"?: string | null,"connection_id"?: string | null,"external_id": string,"followers"?: number | null,"id"?: string,"last_seen_at"?: string,"media_count"?: number | null,"name": string,"organization_id": string,"page_external_id"?: string | null,"picture_url"?: string | null,"platform": string,"posts_synced_at"?: string | null,"sync_error"?: string | null,"username"?: string | null
                  }
                  Update: {
                    "client_id"?: string | null,"connection_id"?: string | null,"external_id"?: string,"followers"?: number | null,"id"?: string,"last_seen_at"?: string,"media_count"?: number | null,"name"?: string,"organization_id"?: string,"page_external_id"?: string | null,"picture_url"?: string | null,"platform"?: string,"posts_synced_at"?: string | null,"sync_error"?: string | null,"username"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "social_profiles_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "social_profiles_connection_id_fkey"
      columns: ["connection_id"]
isOneToOne: false
      referencedRelation: "integration_connections"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "social_profiles_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"tags": {
                  Row: {
                    "color": string,"created_at": string,"id": string,"name": string,"organization_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: string,"created_at"?: string,"id"?: string,"name": string,"organization_id": string
                  }
                  Update: {
                    "color"?: string,"created_at"?: string,"id"?: string,"name"?: string,"organization_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tags_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"task_activity": {
                  Row: {
                    "actor_id": string | null,"created_at": string,"id": number,"kind": string,"task_id": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id"?: string | null,"created_at"?: string,"id"?: never,"kind": string,"task_id": string,"title": string
                  }
                  Update: {
                    "actor_id"?: string | null,"created_at"?: string,"id"?: never,"kind"?: string,"task_id"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "task_activity_actor_id_fkey"
      columns: ["actor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "task_activity_task_id_fkey"
      columns: ["task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"task_attachments": {
                  Row: {
                    "created_at": string,"drive_file_id": string | null,"id": string,"kind": string,"mime_type": string | null,"name": string,"size_bytes": number | null,"storage_path": string | null,"task_id": string,"uploaded_by": string | null,"url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"drive_file_id"?: string | null,"id"?: string,"kind": string,"mime_type"?: string | null,"name": string,"size_bytes"?: number | null,"storage_path"?: string | null,"task_id": string,"uploaded_by"?: string | null,"url"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"drive_file_id"?: string | null,"id"?: string,"kind"?: string,"mime_type"?: string | null,"name"?: string,"size_bytes"?: number | null,"storage_path"?: string | null,"task_id"?: string,"uploaded_by"?: string | null,"url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "task_attachments_task_id_fkey"
      columns: ["task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "task_attachments_uploaded_by_fkey"
      columns: ["uploaded_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"task_checklist_items": {
                  Row: {
                    "created_at": string,"done_at": string | null,"done_by": string | null,"id": string,"position": number,"task_id": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"done_at"?: string | null,"done_by"?: string | null,"id"?: string,"position"?: number,"task_id": string,"title": string
                  }
                  Update: {
                    "created_at"?: string,"done_at"?: string | null,"done_by"?: string | null,"id"?: string,"position"?: number,"task_id"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "task_checklist_items_done_by_fkey"
      columns: ["done_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "task_checklist_items_task_id_fkey"
      columns: ["task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"task_comments": {
                  Row: {
                    "author_id": string,"body": string,"created_at": string,"edited_at": string | null,"id": string,"mentions": (string)[],"task_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string,"body": string,"created_at"?: string,"edited_at"?: string | null,"id"?: string,"mentions"?: (string)[],"task_id": string
                  }
                  Update: {
                    "author_id"?: string,"body"?: string,"created_at"?: string,"edited_at"?: string | null,"id"?: string,"mentions"?: (string)[],"task_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "task_comments_author_id_fkey"
      columns: ["author_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "task_comments_task_id_fkey"
      columns: ["task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"task_content": {
                  Row: {
                    "caption": string | null,"cover_path": string | null,"destination": (string)[],"editor_id": string | null,"final_url": string | null,"format": string | null,"objective": string | null,"post_on": string | null,"post_url": string | null,"raw_url": string | null,"recorder_id": string | null,"recording_on": string | null,"rework_count": number,"script": string | null,"task_id": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "caption"?: string | null,"cover_path"?: string | null,"destination"?: (string)[],"editor_id"?: string | null,"final_url"?: string | null,"format"?: string | null,"objective"?: string | null,"post_on"?: string | null,"post_url"?: string | null,"raw_url"?: string | null,"recorder_id"?: string | null,"recording_on"?: string | null,"rework_count"?: number,"script"?: string | null,"task_id": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "caption"?: string | null,"cover_path"?: string | null,"destination"?: (string)[],"editor_id"?: string | null,"final_url"?: string | null,"format"?: string | null,"objective"?: string | null,"post_on"?: string | null,"post_url"?: string | null,"raw_url"?: string | null,"recorder_id"?: string | null,"recording_on"?: string | null,"rework_count"?: number,"script"?: string | null,"task_id"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "task_content_editor_id_fkey"
      columns: ["editor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "task_content_recorder_id_fkey"
      columns: ["recorder_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "task_content_task_id_fkey"
      columns: ["task_id"]
isOneToOne: true
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "task_content_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"task_deliveries": {
                  Row: {
                    "created_at": string,"created_by": string | null,"id": string,"note": string | null,"task_id": string,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"note"?: string | null,"task_id": string,"version": number
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"id"?: string,"note"?: string | null,"task_id"?: string,"version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "task_deliveries_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "task_deliveries_task_id_fkey"
      columns: ["task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"task_participants": {
                  Row: {
                    "profile_id": string,"task_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "profile_id": string,"task_id": string
                  }
                  Update: {
                    "profile_id"?: string,"task_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "task_participants_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "task_participants_task_id_fkey"
      columns: ["task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"task_stage_history": {
                  Row: {
                    "assignee_id": string | null,"entered_at": string,"id": number,"left_at": string | null,"moved_by": string | null,"step_id": string | null,"step_name": string,"task_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "assignee_id"?: string | null,"entered_at"?: string,"id"?: never,"left_at"?: string | null,"moved_by"?: string | null,"step_id"?: string | null,"step_name": string,"task_id": string
                  }
                  Update: {
                    "assignee_id"?: string | null,"entered_at"?: string,"id"?: never,"left_at"?: string | null,"moved_by"?: string | null,"step_id"?: string | null,"step_name"?: string,"task_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "task_stage_history_assignee_id_fkey"
      columns: ["assignee_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "task_stage_history_moved_by_fkey"
      columns: ["moved_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "task_stage_history_step_id_fkey"
      columns: ["step_id"]
isOneToOne: false
      referencedRelation: "workflow_steps"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "task_stage_history_task_id_fkey"
      columns: ["task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"task_tags": {
                  Row: {
                    "tag_id": string,"task_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "tag_id": string,"task_id": string
                  }
                  Update: {
                    "tag_id"?: string,"task_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "task_tags_tag_id_fkey"
      columns: ["tag_id"]
isOneToOne: false
      referencedRelation: "tags"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "task_tags_task_id_fkey"
      columns: ["task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"task_templates": {
                  Row: {
                    "category": string,"created_at": string,"description": string | null,"due_days": number,"id": string,"is_active": boolean,"name": string,"organization_id": string,"position": number,"priority": string,"repeat_every": number | null,"repeat_unit": string | null,"type": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category": string,"created_at"?: string,"description"?: string | null,"due_days"?: number,"id"?: string,"is_active"?: boolean,"name": string,"organization_id": string,"position"?: number,"priority"?: string,"repeat_every"?: number | null,"repeat_unit"?: string | null,"type"?: string,"updated_at"?: string
                  }
                  Update: {
                    "category"?: string,"created_at"?: string,"description"?: string | null,"due_days"?: number,"id"?: string,"is_active"?: boolean,"name"?: string,"organization_id"?: string,"position"?: number,"priority"?: string,"repeat_every"?: number | null,"repeat_unit"?: string | null,"type"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "task_templates_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"task_time_entries": {
                  Row: {
                    "ended_at": string | null,"id": string,"profile_id": string,"started_at": string,"task_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ended_at"?: string | null,"id"?: string,"profile_id"?: string,"started_at"?: string,"task_id": string
                  }
                  Update: {
                    "ended_at"?: string | null,"id"?: string,"profile_id"?: string,"started_at"?: string,"task_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "task_time_entries_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "task_time_entries_task_id_fkey"
      columns: ["task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"tasks": {
                  Row: {
                    "assignee_id": string | null,"blocked_by_task_id": string | null,"board_column_id": string | null,"board_id": string | null,"client_id": string | null,"completed_at": string | null,"created_at": string,"created_by": string | null,"deleted_at": string | null,"description": string | null,"due_at": string | null,"id": string,"organization_id": string,"pending_assignee": string | null,"playbook_run_id": string | null,"position": number,"priority": string,"repeat_every": number | null,"repeat_from_id": string | null,"repeat_next_id": string | null,"repeat_owner_id": string | null,"repeat_unit": string | null,"routine_id": string | null,"routine_on": string | null,"run_milestone_id": string | null,"sector_id": string | null,"service_id": string | null,"slot_index": number | null,"slot_month": string | null,"slot_total": number | null,"start_at": string | null,"status": string,"title": string,"type": string,"updated_at": string,"waiting_note": string | null,"workflow_step_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "assignee_id"?: string | null,"blocked_by_task_id"?: string | null,"board_column_id"?: string | null,"board_id"?: string | null,"client_id"?: string | null,"completed_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"description"?: string | null,"due_at"?: string | null,"id"?: string,"organization_id": string,"pending_assignee"?: string | null,"playbook_run_id"?: string | null,"position"?: number,"priority"?: string,"repeat_every"?: number | null,"repeat_from_id"?: string | null,"repeat_next_id"?: string | null,"repeat_owner_id"?: string | null,"repeat_unit"?: string | null,"routine_id"?: string | null,"routine_on"?: string | null,"run_milestone_id"?: string | null,"sector_id"?: string | null,"service_id"?: string | null,"slot_index"?: number | null,"slot_month"?: string | null,"slot_total"?: number | null,"start_at"?: string | null,"status"?: string,"title": string,"type"?: string,"updated_at"?: string,"waiting_note"?: string | null,"workflow_step_id"?: string | null
                  }
                  Update: {
                    "assignee_id"?: string | null,"blocked_by_task_id"?: string | null,"board_column_id"?: string | null,"board_id"?: string | null,"client_id"?: string | null,"completed_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"description"?: string | null,"due_at"?: string | null,"id"?: string,"organization_id"?: string,"pending_assignee"?: string | null,"playbook_run_id"?: string | null,"position"?: number,"priority"?: string,"repeat_every"?: number | null,"repeat_from_id"?: string | null,"repeat_next_id"?: string | null,"repeat_owner_id"?: string | null,"repeat_unit"?: string | null,"routine_id"?: string | null,"routine_on"?: string | null,"run_milestone_id"?: string | null,"sector_id"?: string | null,"service_id"?: string | null,"slot_index"?: number | null,"slot_month"?: string | null,"slot_total"?: number | null,"start_at"?: string | null,"status"?: string,"title"?: string,"type"?: string,"updated_at"?: string,"waiting_note"?: string | null,"workflow_step_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "tasks_assignee_id_fkey"
      columns: ["assignee_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_blocked_by_task_id_fkey"
      columns: ["blocked_by_task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_board_column_id_fkey"
      columns: ["board_column_id"]
isOneToOne: false
      referencedRelation: "board_columns"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_board_id_fkey"
      columns: ["board_id"]
isOneToOne: false
      referencedRelation: "boards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_playbook_run_id_fkey"
      columns: ["playbook_run_id"]
isOneToOne: false
      referencedRelation: "playbook_runs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_repeat_from_id_fkey"
      columns: ["repeat_from_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_repeat_next_id_fkey"
      columns: ["repeat_next_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_repeat_owner_id_fkey"
      columns: ["repeat_owner_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_routine_id_fkey"
      columns: ["routine_id"]
isOneToOne: false
      referencedRelation: "service_routines"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_run_milestone_id_fkey"
      columns: ["run_milestone_id"]
isOneToOne: false
      referencedRelation: "run_milestones"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_sector_id_fkey"
      columns: ["sector_id"]
isOneToOne: false
      referencedRelation: "sectors"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_service_id_fkey"
      columns: ["service_id"]
isOneToOne: false
      referencedRelation: "service_catalog"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_workflow_step_id_fkey"
      columns: ["workflow_step_id"]
isOneToOne: false
      referencedRelation: "workflow_steps"
      referencedColumns: ["id"]
    }
                  ]
                },"team_placeholder_clients": {
                  Row: {
                    "client_id": string,"placeholder_id": string,"sector_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"placeholder_id": string,"sector_id": string
                  }
                  Update: {
                    "client_id"?: string,"placeholder_id"?: string,"sector_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "team_placeholder_clients_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "team_placeholder_clients_placeholder_id_fkey"
      columns: ["placeholder_id"]
isOneToOne: false
      referencedRelation: "team_placeholders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "team_placeholder_clients_sector_id_fkey"
      columns: ["sector_id"]
isOneToOne: false
      referencedRelation: "sectors"
      referencedColumns: ["id"]
    }
                  ]
                },"team_placeholder_tasks": {
                  Row: {
                    "as_participant": boolean,"placeholder_id": string,"task_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "as_participant"?: boolean,"placeholder_id": string,"task_id": string
                  }
                  Update: {
                    "as_participant"?: boolean,"placeholder_id"?: string,"task_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "team_placeholder_tasks_placeholder_id_fkey"
      columns: ["placeholder_id"]
isOneToOne: false
      referencedRelation: "team_placeholders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "team_placeholder_tasks_task_id_fkey"
      columns: ["task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["id"]
    }
                  ]
                },"team_placeholders": {
                  Row: {
                    "aliases": (string)[],"created_at": string,"dismissed_at": string | null,"dismissed_by": string | null,"id": string,"invitation_id": string | null,"linked_at": string | null,"linked_by": string | null,"name": string,"note": string | null,"organization_id": string,"profile_id": string | null,"sector_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "aliases"?: (string)[],"created_at"?: string,"dismissed_at"?: string | null,"dismissed_by"?: string | null,"id"?: string,"invitation_id"?: string | null,"linked_at"?: string | null,"linked_by"?: string | null,"name": string,"note"?: string | null,"organization_id": string,"profile_id"?: string | null,"sector_id"?: string | null
                  }
                  Update: {
                    "aliases"?: (string)[],"created_at"?: string,"dismissed_at"?: string | null,"dismissed_by"?: string | null,"id"?: string,"invitation_id"?: string | null,"linked_at"?: string | null,"linked_by"?: string | null,"name"?: string,"note"?: string | null,"organization_id"?: string,"profile_id"?: string | null,"sector_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "team_placeholders_dismissed_by_fkey"
      columns: ["dismissed_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "team_placeholders_invitation_id_fkey"
      columns: ["invitation_id"]
isOneToOne: false
      referencedRelation: "invitations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "team_placeholders_linked_by_fkey"
      columns: ["linked_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "team_placeholders_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "team_placeholders_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "team_placeholders_sector_id_fkey"
      columns: ["sector_id"]
isOneToOne: false
      referencedRelation: "sectors"
      referencedColumns: ["id"]
    }
                  ]
                },"traffic_checks": {
                  Row: {
                    "client_id": string,"created_at": string,"decisions": NonNullable<Json>,"done_at": string,"done_by": string | null,"id": string,"items": NonNullable<Json>,"kind": string,"notes": string | null,"organization_id": string,"period_on": string,"problems": number
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"created_at"?: string,"decisions"?: NonNullable<Json>,"done_at"?: string,"done_by"?: string | null,"id"?: string,"items": NonNullable<Json>,"kind": string,"notes"?: string | null,"organization_id"?: string,"period_on": string,"problems"?: number
                  }
                  Update: {
                    "client_id"?: string,"created_at"?: string,"decisions"?: NonNullable<Json>,"done_at"?: string,"done_by"?: string | null,"id"?: string,"items"?: NonNullable<Json>,"kind"?: string,"notes"?: string | null,"organization_id"?: string,"period_on"?: string,"problems"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "traffic_checks_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "traffic_checks_done_by_fkey"
      columns: ["done_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "traffic_checks_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"training_assignments": {
                  Row: {
                    "assigned_by": string | null,"completed_at": string | null,"created_at": string,"due_on": string | null,"id": string,"profile_id": string,"training_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "assigned_by"?: string | null,"completed_at"?: string | null,"created_at"?: string,"due_on"?: string | null,"id"?: string,"profile_id": string,"training_id": string
                  }
                  Update: {
                    "assigned_by"?: string | null,"completed_at"?: string | null,"created_at"?: string,"due_on"?: string | null,"id"?: string,"profile_id"?: string,"training_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "training_assignments_assigned_by_fkey"
      columns: ["assigned_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "training_assignments_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "training_assignments_training_id_fkey"
      columns: ["training_id"]
isOneToOne: false
      referencedRelation: "trainings"
      referencedColumns: ["id"]
    }
                  ]
                },"training_lessons": {
                  Row: {
                    "body": string | null,"created_at": string,"duration_min": number | null,"file_name": string | null,"file_path": string | null,"id": string,"position": number,"title": string,"training_id": string,"updated_at": string,"video_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string | null,"created_at"?: string,"duration_min"?: number | null,"file_name"?: string | null,"file_path"?: string | null,"id"?: string,"position"?: number,"title": string,"training_id": string,"updated_at"?: string,"video_url"?: string | null
                  }
                  Update: {
                    "body"?: string | null,"created_at"?: string,"duration_min"?: number | null,"file_name"?: string | null,"file_path"?: string | null,"id"?: string,"position"?: number,"title"?: string,"training_id"?: string,"updated_at"?: string,"video_url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "training_lessons_training_id_fkey"
      columns: ["training_id"]
isOneToOne: false
      referencedRelation: "trainings"
      referencedColumns: ["id"]
    }
                  ]
                },"training_progress": {
                  Row: {
                    "completed_at": string,"lesson_id": string,"profile_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "completed_at"?: string,"lesson_id": string,"profile_id": string
                  }
                  Update: {
                    "completed_at"?: string,"lesson_id"?: string,"profile_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "training_progress_lesson_id_fkey"
      columns: ["lesson_id"]
isOneToOne: false
      referencedRelation: "training_lessons"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "training_progress_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"trainings": {
                  Row: {
                    "category": string,"created_at": string,"created_by": string | null,"id": string,"is_published": boolean,"organization_id": string,"position": number,"summary": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"is_published"?: boolean,"organization_id": string,"position"?: number,"summary"?: string | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "category"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"is_published"?: boolean,"organization_id"?: string,"position"?: number,"summary"?: string | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "trainings_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "trainings_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"trello_imports": {
                  Row: {
                    "board_id": string,"cards": number,"client_id": string,"comments": number,"created_at": string,"id": string,"imported_by": string | null,"organization_id": string,"source_id": string,"source_name": string,"undone_at": string | null,"undone_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "board_id": string,"cards": number,"client_id": string,"comments": number,"created_at"?: string,"id"?: string,"imported_by"?: string | null,"organization_id": string,"source_id": string,"source_name": string,"undone_at"?: string | null,"undone_by"?: string | null
                  }
                  Update: {
                    "board_id"?: string,"cards"?: number,"client_id"?: string,"comments"?: number,"created_at"?: string,"id"?: string,"imported_by"?: string | null,"organization_id"?: string,"source_id"?: string,"source_name"?: string,"undone_at"?: string | null,"undone_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "trello_imports_board_id_fkey"
      columns: ["board_id"]
isOneToOne: false
      referencedRelation: "boards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "trello_imports_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "trello_imports_imported_by_fkey"
      columns: ["imported_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "trello_imports_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "trello_imports_undone_by_fkey"
      columns: ["undone_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"user_permission_overrides": {
                  Row: {
                    "created_at": string,"created_by": string | null,"effect": Database["public"]['Enums']["override_effect"],"permission_key": string,"scope": Database["public"]['Enums']["permission_scope"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"effect": Database["public"]['Enums']["override_effect"],"permission_key": string,"scope"?: Database["public"]['Enums']["permission_scope"],"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"effect"?: Database["public"]['Enums']["override_effect"],"permission_key"?: string,"scope"?: Database["public"]['Enums']["permission_scope"],"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "user_permission_overrides_permission_key_fkey"
      columns: ["permission_key"]
isOneToOne: false
      referencedRelation: "permissions"
      referencedColumns: ["key"]
    },{
      foreignKeyName: "user_permission_overrides_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"user_roles": {
                  Row: {
                    "created_at": string,"created_by": string | null,"role_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"role_id": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"role_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "user_roles_role_id_fkey"
      columns: ["role_id"]
isOneToOne: false
      referencedRelation: "roles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "user_roles_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"utm_links": {
                  Row: {
                    "base_url": string,"campaign": string,"client_id": string,"content": string | null,"created_at": string,"created_by": string | null,"id": string,"label": string,"medium": string,"organization_id": string,"platform": string,"source": string,"term": string | null,"url": string
                  }
                  ComputedFields: never
                  Insert: {
                    "base_url": string,"campaign": string,"client_id": string,"content"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"label": string,"medium": string,"organization_id"?: string,"platform": string,"source": string,"term"?: string | null,"url": string
                  }
                  Update: {
                    "base_url"?: string,"campaign"?: string,"client_id"?: string,"content"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"label"?: string,"medium"?: string,"organization_id"?: string,"platform"?: string,"source"?: string,"term"?: string | null,"url"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "utm_links_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "utm_links_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "utm_links_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"wa_conversation_tags": {
                  Row: {
                    "conversation_id": string,"tag_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "conversation_id": string,"tag_id": string
                  }
                  Update: {
                    "conversation_id"?: string,"tag_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wa_conversation_tags_conversation_id_fkey"
      columns: ["conversation_id"]
isOneToOne: false
      referencedRelation: "wa_conversations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wa_conversation_tags_tag_id_fkey"
      columns: ["tag_id"]
isOneToOne: false
      referencedRelation: "wa_tags"
      referencedColumns: ["id"]
    }
                  ]
                },"wa_conversations": {
                  Row: {
                    "ad_at": string | null,"ad_ctwa_clid": string | null,"ad_headline": string | null,"ad_source_id": string | null,"ad_source_url": string | null,"assignee_id": string | null,"avatar_checked_at": string | null,"avatar_url": string | null,"chat_id": string,"connection_id": string,"contact_name": string,"created_at": string,"deleted_at": string | null,"id": string,"imported_at": string | null,"kind": string,"last_inbound_at": string | null,"last_message_at": string | null,"last_preview": string | null,"lead_id": string | null,"organization_id": string,"phone": string | null,"status": string,"unread_count": number,"waiting_reply": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "ad_at"?: string | null,"ad_ctwa_clid"?: string | null,"ad_headline"?: string | null,"ad_source_id"?: string | null,"ad_source_url"?: string | null,"assignee_id"?: string | null,"avatar_checked_at"?: string | null,"avatar_url"?: string | null,"chat_id": string,"connection_id": string,"contact_name"?: string,"created_at"?: string,"deleted_at"?: string | null,"id"?: string,"imported_at"?: string | null,"kind"?: string,"last_inbound_at"?: string | null,"last_message_at"?: string | null,"last_preview"?: string | null,"lead_id"?: string | null,"organization_id": string,"phone"?: string | null,"status"?: string,"unread_count"?: number,"waiting_reply"?: boolean
                  }
                  Update: {
                    "ad_at"?: string | null,"ad_ctwa_clid"?: string | null,"ad_headline"?: string | null,"ad_source_id"?: string | null,"ad_source_url"?: string | null,"assignee_id"?: string | null,"avatar_checked_at"?: string | null,"avatar_url"?: string | null,"chat_id"?: string,"connection_id"?: string,"contact_name"?: string,"created_at"?: string,"deleted_at"?: string | null,"id"?: string,"imported_at"?: string | null,"kind"?: string,"last_inbound_at"?: string | null,"last_message_at"?: string | null,"last_preview"?: string | null,"lead_id"?: string | null,"organization_id"?: string,"phone"?: string | null,"status"?: string,"unread_count"?: number,"waiting_reply"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "wa_conversations_assignee_id_fkey"
      columns: ["assignee_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wa_conversations_connection_id_fkey"
      columns: ["connection_id"]
isOneToOne: false
      referencedRelation: "whatsapp_connections"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wa_conversations_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wa_conversations_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"wa_imports": {
                  Row: {
                    "connection_id": string,"contacts_done": number,"created_at": string,"created_by": string | null,"finished_at": string | null,"groups_done": number,"id": string,"include_contacts": boolean,"include_groups": boolean,"last_error": string | null,"lease_until": string | null,"messages_done": number,"next_offset": number,"not_before": string,"organization_id": string,"pass": number,"skipped": number,"status": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "connection_id": string,"contacts_done"?: number,"created_at"?: string,"created_by"?: string | null,"finished_at"?: string | null,"groups_done"?: number,"id"?: string,"include_contacts"?: boolean,"include_groups"?: boolean,"last_error"?: string | null,"lease_until"?: string | null,"messages_done"?: number,"next_offset"?: number,"not_before"?: string,"organization_id": string,"pass"?: number,"skipped"?: number,"status"?: string,"updated_at"?: string
                  }
                  Update: {
                    "connection_id"?: string,"contacts_done"?: number,"created_at"?: string,"created_by"?: string | null,"finished_at"?: string | null,"groups_done"?: number,"id"?: string,"include_contacts"?: boolean,"include_groups"?: boolean,"last_error"?: string | null,"lease_until"?: string | null,"messages_done"?: number,"next_offset"?: number,"not_before"?: string,"organization_id"?: string,"pass"?: number,"skipped"?: number,"status"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wa_imports_connection_id_fkey"
      columns: ["connection_id"]
isOneToOne: false
      referencedRelation: "whatsapp_connections"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wa_imports_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wa_imports_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"wa_quick_replies": {
                  Row: {
                    "body": string,"id": string,"organization_id": string,"shortcut": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"id"?: string,"organization_id"?: string,"shortcut": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "body"?: string,"id"?: string,"organization_id"?: string,"shortcut"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "wa_quick_replies_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wa_quick_replies_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"wa_settings": {
                  Row: {
                    "organization_id": string,"radar_minutes": number,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "organization_id": string,"radar_minutes"?: number,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "organization_id"?: string,"radar_minutes"?: number,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "wa_settings_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: true
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wa_settings_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"wa_tags": {
                  Row: {
                    "color": string,"created_at": string,"id": string,"name": string,"organization_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: string,"created_at"?: string,"id"?: string,"name": string,"organization_id"?: string
                  }
                  Update: {
                    "color"?: string,"created_at"?: string,"id"?: string,"name"?: string,"organization_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wa_tags_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"whatsapp_connections": {
                  Row: {
                    "api_key_enc": string,"base_url": string,"connected_by": string | null,"created_at": string,"id": string,"last_error": string | null,"last_event_at": string | null,"me_id": string | null,"me_name": string | null,"organization_id": string,"session": string,"status": string,"updated_at": string,"webhook_secret_enc": string
                  }
                  ComputedFields: never
                  Insert: {
                    "api_key_enc": string,"base_url": string,"connected_by"?: string | null,"created_at"?: string,"id"?: string,"last_error"?: string | null,"last_event_at"?: string | null,"me_id"?: string | null,"me_name"?: string | null,"organization_id": string,"session"?: string,"status"?: string,"updated_at"?: string,"webhook_secret_enc": string
                  }
                  Update: {
                    "api_key_enc"?: string,"base_url"?: string,"connected_by"?: string | null,"created_at"?: string,"id"?: string,"last_error"?: string | null,"last_event_at"?: string | null,"me_id"?: string | null,"me_name"?: string | null,"organization_id"?: string,"session"?: string,"status"?: string,"updated_at"?: string,"webhook_secret_enc"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "whatsapp_connections_connected_by_fkey"
      columns: ["connected_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "whatsapp_connections_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: true
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"whatsapp_groups": {
                  Row: {
                    "client_id": string | null,"connection_id": string,"id": string,"is_alerts": boolean,"is_reports": boolean,"jid": string,"last_seen_at": string,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id"?: string | null,"connection_id": string,"id"?: string,"is_alerts"?: boolean,"is_reports"?: boolean,"jid": string,"last_seen_at"?: string,"name"?: string
                  }
                  Update: {
                    "client_id"?: string | null,"connection_id"?: string,"id"?: string,"is_alerts"?: boolean,"is_reports"?: boolean,"jid"?: string,"last_seen_at"?: string,"name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "whatsapp_groups_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "whatsapp_groups_connection_id_fkey"
      columns: ["connection_id"]
isOneToOne: false
      referencedRelation: "whatsapp_connections"
      referencedColumns: ["id"]
    }
                  ]
                },"whatsapp_messages": {
                  Row: {
                    "ack": string | null,"author": string | null,"author_name": string | null,"body": string | null,"chat_id": string,"connection_id": string,"created_at": string,"from_me": boolean,"id": string,"kind": string,"media_mime": string | null,"media_name": string | null,"media_path": string | null,"sent_at": string,"wamid": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ack"?: string | null,"author"?: string | null,"author_name"?: string | null,"body"?: string | null,"chat_id": string,"connection_id": string,"created_at"?: string,"from_me"?: boolean,"id"?: string,"kind"?: string,"media_mime"?: string | null,"media_name"?: string | null,"media_path"?: string | null,"sent_at": string,"wamid": string
                  }
                  Update: {
                    "ack"?: string | null,"author"?: string | null,"author_name"?: string | null,"body"?: string | null,"chat_id"?: string,"connection_id"?: string,"created_at"?: string,"from_me"?: boolean,"id"?: string,"kind"?: string,"media_mime"?: string | null,"media_name"?: string | null,"media_path"?: string | null,"sent_at"?: string,"wamid"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "whatsapp_messages_connection_id_fkey"
      columns: ["connection_id"]
isOneToOne: false
      referencedRelation: "whatsapp_connections"
      referencedColumns: ["id"]
    }
                  ]
                },"whatsapp_outbox": {
                  Row: {
                    "body": string,"chat_id": string,"chat_name": string | null,"connection_id": string,"created_at": string,"created_by": string | null,"dedupe_key": string | null,"error": string | null,"id": string,"kind": string,"ok": boolean | null
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"chat_id": string,"chat_name"?: string | null,"connection_id": string,"created_at"?: string,"created_by"?: string | null,"dedupe_key"?: string | null,"error"?: string | null,"id"?: string,"kind": string,"ok"?: boolean | null
                  }
                  Update: {
                    "body"?: string,"chat_id"?: string,"chat_name"?: string | null,"connection_id"?: string,"created_at"?: string,"created_by"?: string | null,"dedupe_key"?: string | null,"error"?: string | null,"id"?: string,"kind"?: string,"ok"?: boolean | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "whatsapp_outbox_connection_id_fkey"
      columns: ["connection_id"]
isOneToOne: false
      referencedRelation: "whatsapp_connections"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "whatsapp_outbox_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"workflow_steps": {
                  Row: {
                    "archived_at": string | null,"color": string,"created_at": string,"id": string,"is_rework": boolean,"name": string,"position": number,"sector_id": string | null,"status": string,"waits_client": boolean,"workflow_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "archived_at"?: string | null,"color"?: string,"created_at"?: string,"id"?: string,"is_rework"?: boolean,"name": string,"position": number,"sector_id"?: string | null,"status"?: string,"waits_client"?: boolean,"workflow_id": string
                  }
                  Update: {
                    "archived_at"?: string | null,"color"?: string,"created_at"?: string,"id"?: string,"is_rework"?: boolean,"name"?: string,"position"?: number,"sector_id"?: string | null,"status"?: string,"waits_client"?: boolean,"workflow_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "workflow_steps_sector_id_fkey"
      columns: ["sector_id"]
isOneToOne: false
      referencedRelation: "sectors"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "workflow_steps_workflow_id_fkey"
      columns: ["workflow_id"]
isOneToOne: false
      referencedRelation: "workflows"
      referencedColumns: ["id"]
    }
                  ]
                },"workflows": {
                  Row: {
                    "board_sector_id": string | null,"created_at": string,"id": string,"name": string,"organization_id": string,"task_type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "board_sector_id"?: string | null,"created_at"?: string,"id"?: string,"name": string,"organization_id": string,"task_type": string
                  }
                  Update: {
                    "board_sector_id"?: string | null,"created_at"?: string,"id"?: string,"name"?: string,"organization_id"?: string,"task_type"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "workflows_board_sector_id_fkey"
      columns: ["board_sector_id"]
isOneToOne: false
      referencedRelation: "sectors"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "workflows_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "accept_proposal":
{ Args: { "p_ip": string,"p_name": string,"p_token": string }; Returns: string
                           },
"ack_ad_alert":
{ Args: { "p_id": string }; Returns: undefined
                           },
"ad_access_people":
{ Args: Record<PropertyKey, never>; Returns: {
              "clients": number,"email": string,"full_name": string,"granted": (string)[],"id": string,"roles": string
            }[]
                           },
"ad_accounts_manageable":
{ Args: { "p_ids": (string)[] }; Returns: string[]
                           },
"add_delivery":
{ Args: { "p_assets": Json,"p_note": string,"p_task": string }; Returns: number
                           },
"admin_deactivate_user":
{ Args: { "p_successor"?: string,"p_user": string }; Returns: Json
                           },
"admin_open_work":
{ Args: { "p_user": string }; Returns: Json
                           },
"admin_set_user_active":
{ Args: { "p_active": boolean,"p_user": string }; Returns: undefined
                           },
"admin_set_user_role":
{ Args: { "p_role": string,"p_user": string }; Returns: undefined
                           },
"admin_successors":
{ Args: { "p_user": string }; Returns: {
              "crm": boolean,"full_name": string,"id": string
            }[]
                           },
"agency_totals":
{ Args: { "p_since": string,"p_until": string }; Returns: Json
                           },
"apply_playbook":
{ Args: { "p_client": string,"p_playbook": string,"p_start": string }; Returns: string
                           },
"archive_client":
{ Args: { "p_client": string }; Returns: undefined
                           },
"assign_conversation":
{ Args: { "p_id": string,"p_user": string }; Returns: undefined
                           },
"cadence_due_messages":
{ Args: { "p_limit": number }; Returns: {
              "activity_id": string,"lead_id": string,"message": string,"organization_id": string,"phone": string
            }[]
                           },
"campaign_plan_clients":
{ Args: Record<PropertyKey, never>; Returns: {
              "id": string,"name": string
            }[]
                           },
"can_manage_client_ads":
{ Args: { "p_client": string }; Returns: boolean
                           },
"can_manage_portal":
{ Args: { "p_client": string }; Returns: boolean
                           },
"can_refresh_social":
{ Args: { "p_client": string }; Returns: boolean
                           },
"cancel_post":
{ Args: { "p_id": string }; Returns: undefined
                           },
"change_cadence":
{ Args: { "p_action": string,"p_id": string }; Returns: undefined
                           },
"claim_due_posts":
{ Args: { "p_limit": number }; Returns: {
              "attempts": number,"client_id": string,"container_id": string,"id": string,"organization_id": string,"profile_id": string
            }[]
                           },
"claim_pending_pushes":
{ Args: { "p_limit"?: number }; Returns: {
              "body": string,"href": string,"id": string,"kind": string,"title": string,"user_id": string
            }[]
                           },
"client_contract_fees":
{ Args: { "p_client": string }; Returns: {
              "id": string,"monthly_fee_cents": number
            }[]
                           },
"client_drive_folder":
{ Args: { "p_client": string }; Returns: string
                           },
"client_operational_summary":
{ Args: { "p_client": string }; Returns: {
              "answer": string,"label": string,"section": string
            }[]
                           },
"client_pending_team":
{ Args: { "p_client": string }; Returns: {
              "name": string,"sector_id": string
            }[]
                           },
"complete_onboarding":
{ Args: { "p_client": string }; Returns: number
                           },
"create_approval_link":
{ Args: { "p_days"?: number,"p_task": string,"p_token_hash": string }; Returns: string
                           },
"create_client_connect_link":
{ Args: { "p_client": string,"p_days"?: number,"p_provider"?: string,"p_token_hash": string }; Returns: string
                           },
"create_creative_request":
{ Args: { "p": Json }; Returns: string
                           },
"create_handoff":
{ Args: { "p": Json }; Returns: string
                           },
"create_lead_from_conversation":
{ Args: { "p_id": string,"p_name": string }; Returns: string
                           },
"create_lead_review_link":
{ Args: { "p_client": string,"p_token_hash": string }; Returns: undefined
                           },
"creative_linkable_ads":
{ Args: { "p_library": string }; Returns: {
              "account_name": string,"ad_id": string,"campaign_name": string,"effective_status": string,"name": string
            }[]
                           },
"creative_linked_ads":
{ Args: { "p_library": string }; Returns: {
              "account_name": string,"ad_id": string,"campaign_name": string,"effective_status": string,"fatigued": boolean,"frequency": number,"name": string,"source": string,"thumbnail_url": string
            }[]
                           },
"creative_performance":
{ Args: { "p_ids": (string)[],"p_since"?: string,"p_until"?: string }; Returns: {
              "active_ads": number,"ads": number,"clicks": number,"days_live": number,"fatigued": boolean,"first_day": string,"frequency": number,"impressions": number,"last_day": string,"leads": number,"library_id": string,"link_clicks": number,"messages": number,"purchase_value_cents": number,"purchases": number,"spend_cents": number,"thruplays": number,"video_views": number
            }[]
                           },
"crm_people":
{ Args: Record<PropertyKey, never>; Returns: {
              "full_name": string,"id": string
            }[]
                           },
"decide_approval":
{ Args: { "p_comment": string,"p_decision": string,"p_ip": string,"p_name": string,"p_token_hash": string }; Returns: string
                           },
"delete_conversation":
{ Args: { "p_id": string,"p_restore"?: boolean }; Returns: undefined
                           },
"delete_marketing_date":
{ Args: { "p_id": string }; Returns: undefined
                           },
"delete_quick_reply":
{ Args: { "p_id": string }; Returns: undefined
                           },
"delete_report_template":
{ Args: { "p_id": string }; Returns: undefined
                           },
"delete_wa_tag":
{ Args: { "p_id": string }; Returns: undefined
                           },
"dismiss_team_placeholder":
{ Args: { "p_dismiss": boolean,"p_placeholder": string }; Returns: undefined
                           },
"duplicate_role":
{ Args: { "p_name": string,"p_role": string }; Returns: string
                           },
"enroll_lead":
{ Args: { "p_lead": string,"p_start": string,"p_template": string }; Returns: string
                           },
"finalize_invitation":
{ Args: { "p_full_name": string,"p_invitation": string }; Returns: string
                           },
"finish_post":
{ Args: { "p_container": string,"p_error": string,"p_external": string,"p_id": string,"p_permalink": string,"p_status": string }; Returns: undefined
                           },
"finish_pushes":
{ Args: { "p_failed": (string)[],"p_sent": (string)[],"p_skipped": (string)[] }; Returns: undefined
                           },
"import_clients":
{ Args: { "p_file": string,"p_mode": string,"p_rows": Json }; Returns: string
                           },
"import_leads":
{ Args: { "p_file": string,"p_pipeline": string,"p_rows": Json }; Returns: Json
                           },
"import_trello_board":
{ Args: { "p_board": Json,"p_client": string }; Returns: string
                           },
"inbox_agents":
{ Args: Record<PropertyKey, never>; Returns: {
              "full_name": string,"id": string
            }[]
                           },
"integration_status":
{ Args: Record<PropertyKey, never>; Returns: {
              "account_email": string,"account_name": string,"accounts_synced_at": string,"client_id": string,"client_name": string,"connected_by_name": string,"created_at": string,"expires_at": string,"id": string,"last_error": string,"method": string,"owner_kind": string,"provider": string,"purpose": string,"scopes": (string)[],"status": string
            }[]
                           },
"link_conversation_lead":
{ Args: { "p_id": string,"p_lead": string }; Returns: undefined
                           },
"link_creative_ad":
{ Args: { "p_ad": string,"p_library": string }; Returns: undefined
                           },
"link_team_placeholder":
{ Args: { "p_placeholder": string,"p_profile": string }; Returns: number
                           },
"mark_all_notifications_read":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"mark_conversation_read":
{ Args: { "p_id": string }; Returns: undefined
                           },
"mark_post_deleted":
{ Args: { "p_id": string }; Returns: undefined
                           },
"mark_prospect_places":
{ Args: { "p_import": string,"p_places": Json }; Returns: number
                           },
"marketing_calendar_clients":
{ Args: Record<PropertyKey, never>; Returns: {
              "can_request": boolean,"id": string,"name": string
            }[]
                           },
"move_board_column":
{ Args: { "p_direction": string,"p_id": string }; Returns: undefined
                           },
"move_lead":
{ Args: { "p_lead": string,"p_reason"?: string,"p_stage": string }; Returns: undefined
                           },
"move_task":
{ Args: { "p_column": string,"p_position": number,"p_step": string,"p_task": string }; Returns: undefined
                           },
"my_permissions":
{ Args: Record<PropertyKey, never>; Returns: {
              "permission_key": string,"scope": Database["public"]['Enums']["permission_scope"]
            }[]
                           },
"my_personal_data":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"national_marketing_dates":
{ Args: { "p_end": string,"p_start": string }; Returns: {
              "on_date": string,"title": string
            }[]
                           },
"notify_client_ads_team":
{ Args: { "p_body": string,"p_client": string,"p_dedupe": string,"p_extra": string,"p_href": string,"p_title": string }; Returns: number
                           },
"notify_perm_holders":
{ Args: { "p_actor": string,"p_body": string,"p_dedupe": string,"p_href": string,"p_kind": string,"p_org": string,"p_perm": string,"p_title": string }; Returns: number
                           },
"notify_users":
{ Args: { "p_actor": string,"p_body": string,"p_dedupe_key": string,"p_href": string,"p_kind": string,"p_title": string,"p_users": (string)[] }; Returns: number
                           },
"onboarding_missing":
{ Args: { "p_client": string }; Returns: (string)[]
                           },
"portal_approvals":
{ Args: { "p_client": string }; Returns: Json
                           },
"portal_decide":
{ Args: { "p_comment": string,"p_decision": string,"p_task": string }; Returns: undefined
                           },
"portal_file_path":
{ Args: { "p_client": string,"p_id": string,"p_kind": string }; Returns: string
                           },
"portal_files":
{ Args: { "p_client": string }; Returns: Json
                           },
"portal_home":
{ Args: { "p_client": string }; Returns: Json
                           },
"portal_people":
{ Args: { "p_client": string }; Returns: Json
                           },
"portal_schedule":
{ Args: { "p_client": string,"p_end": string,"p_start": string }; Returns: {
              "caption": string,"cover_path": string,"done": boolean,"final_url": string,"format": string,"post_on": string,"post_url": string,"task_id": string,"title": string
            }[]
                           },
"portal_strategy":
{ Args: { "p_client": string }; Returns: Json
                           },
"post_for_delete":
{ Args: { "p_id": string }; Returns: {
              "external_id": string,"format": string,"profile_id": string
            }[]
                           },
"proposal_viewed":
{ Args: { "p_ip": string,"p_token": string,"p_user_agent": string }; Returns: string
                           },
"prospector_month_usage":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"publish_onboarding_form":
{ Args: { "p_sections": Json }; Returns: number
                           },
"publish_targets":
{ Args: { "p_client": string }; Returns: {
              "missing": (string)[],"name": string,"platform": string,"profile_id": string,"username": string
            }[]
                           },
"rate_client_lead":
{ Args: { "p_lead": string,"p_name": string,"p_note": string,"p_quality": string,"p_token_hash": string }; Returns: string
                           },
"rate_limit_blocked":
{ Args: { "p_bucket": string,"p_max": number,"p_window_seconds": number }; Returns: boolean
                           },
"rate_limit_hit":
{ Args: { "p_bucket": string,"p_max": number,"p_window_seconds": number }; Returns: boolean
                           },
"rate_limit_reset":
{ Args: { "p_bucket": string }; Returns: undefined
                           },
"record_ad_change":
{ Args: { "p_account": string,"p_category": string,"p_what": string,"p_why": string }; Returns: string
                           },
"refuse_proposal":
{ Args: { "p_id": string,"p_reason": string }; Returns: undefined
                           },
"report_routine":
{ Args: Record<PropertyKey, never>; Returns: {
              "area": string,"can_send": boolean,"client_code": number,"client_id": string,"client_name": string,"feedback": string,"feedback_note": string,"last_sent_on": string,"link": string,"report_id": string,"sent_by": string,"sent_on": string
            }[]
                           },
"reschedule_post":
{ Args: { "p_at": string,"p_id": string }; Returns: undefined
                           },
"reset_alert_limits":
{ Args: { "p_client": string }; Returns: undefined
                           },
"resolve_ad_alert":
{ Args: { "p_id": string,"p_note": string }; Returns: undefined
                           },
"review_creative":
{ Args: { "p_comment": string,"p_decision": string,"p_task": string }; Returns: undefined
                           },
"revoke_client_connect_link":
{ Args: { "p_id": string }; Returns: undefined
                           },
"revoke_lead_review_link":
{ Args: { "p_client": string }; Returns: undefined
                           },
"save_ad_account":
{ Args: { "p_client": string,"p_enabled": boolean,"p_id": string }; Returns: undefined
                           },
"save_alert_limits":
{ Args: { "p_client": string,"p_daily_spend_max_cents": number,"p_fatigue_ctr_drop": number,"p_fatigue_enabled": boolean,"p_fatigue_frequency": number,"p_funds_days": number,"p_funds_min_cents": number,"p_no_delivery": boolean }; Returns: undefined
                           },
"save_cadence":
{ Args: { "p_description": string,"p_id": string,"p_name": string,"p_steps": Json }; Returns: string
                           },
"save_client_strategy":
{ Args: { "p_body": string,"p_client": string,"p_publish": boolean }; Returns: string
                           },
"save_content":
{ Args: { "p": Json,"p_task": string }; Returns: undefined
                           },
"save_marketing_date":
{ Args: { "p": Json }; Returns: string
                           },
"save_naming_convention":
{ Args: { "p_ad": string,"p_adset": string,"p_campaign": string }; Returns: undefined
                           },
"save_proposal":
{ Args: { "p": Json }; Returns: string
                           },
"save_quick_reply":
{ Args: { "p_body": string,"p_id": string,"p_shortcut": string }; Returns: string
                           },
"save_recording":
{ Args: { "p": Json }; Returns: string
                           },
"save_report_template":
{ Args: { "p_body": string,"p_default": boolean,"p_id": string,"p_name": string }; Returns: string
                           },
"save_social_profile":
{ Args: { "p_client": string,"p_id": string }; Returns: undefined
                           },
"save_wa_tag":
{ Args: { "p_color": string,"p_id": string,"p_name": string }; Returns: string
                           },
"save_whatsapp_group":
{ Args: { "p_alerts": boolean,"p_client": string,"p_id": string,"p_reports": boolean }; Returns: undefined
                           },
"schedule_overview":
{ Args: { "p_end": string,"p_start": string }; Returns: {
              "client_code": number,"client_id": string,"client_name": string,"contracted": number,"mine": boolean,"posted": number,"scheduled": number,"social": (string)[],"undated": number
            }[]
                           },
"schedule_post":
{ Args: { "p_at": string,"p_caption": string,"p_client": string,"p_format": string,"p_images": (string)[],"p_profiles": (string)[],"p_task": string,"p_video_drive_id": string,"p_video_path": string }; Returns: (string)[]
                           },
"send_proposal":
{ Args: { "p_id": string }; Returns: string
                           },
"send_test_notification":
{ Args: { "p_user": string }; Returns: undefined
                           },
"set_ad_account_access":
{ Args: { "p_accounts": (string)[],"p_profile": string }; Returns: number
                           },
"set_ad_frequency":
{ Args: { "p_account": string,"p_rows": Json }; Returns: undefined
                           },
"set_cadence_active":
{ Args: { "p_active": boolean,"p_id": string }; Returns: undefined
                           },
"set_client_report_schedule":
{ Args: { "p_client": string,"p_frequency": string,"p_hour": number,"p_month_day": number }; Returns: undefined
                           },
"set_client_report_template":
{ Args: { "p_client": string,"p_template": string }; Returns: undefined
                           },
"set_client_service":
{ Args: { "p_client": string,"p_price_cents"?: number,"p_qty": number,"p_service": string }; Returns: undefined
                           },
"set_client_service_now":
{ Args: { "p_client": string,"p_qty": number,"p_service": string }; Returns: number
                           },
"set_client_status":
{ Args: { "p_client": string,"p_status": string }; Returns: undefined
                           },
"set_content_cover":
{ Args: { "p_path": string,"p_task": string }; Returns: undefined
                           },
"set_conversation_status":
{ Args: { "p_id": string,"p_status": string }; Returns: undefined
                           },
"set_conversation_tags":
{ Args: { "p_id": string,"p_tags": (string)[] }; Returns: undefined
                           },
"set_inbox_settings":
{ Args: { "p_radar_minutes": number }; Returns: undefined
                           },
"set_lead_opt_out":
{ Args: { "p_lead": string,"p_note": string,"p_out": boolean }; Returns: undefined
                           },
"set_onboarding_recipients":
{ Args: { "p_ids": (string)[] }; Returns: undefined
                           },
"set_portal_user_active":
{ Args: { "p_active": boolean,"p_user": string }; Returns: string
                           },
"set_task_status":
{ Args: { "p_position"?: number,"p_status": string,"p_task": string }; Returns: undefined
                           },
"set_team_placeholder_invitation":
{ Args: { "p_invitation": string,"p_placeholder": string }; Returns: undefined
                           },
"start_timer":
{ Args: { "p_task": string }; Returns: undefined
                           },
"stop_timer":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"sync_link_creatives":
{ Args: { "p_account": string }; Returns: number
                           },
"toggle_client_ad_account":
{ Args: { "p_enabled": boolean,"p_id": string }; Returns: undefined
                           },
"traffic_routine":
{ Args: Record<PropertyKey, never>; Returns: {
              "client_code": number,"client_id": string,"client_name": string,"daily_by": string,"daily_done_at": string,"daily_id": string,"daily_problems": number,"last_daily_on": string,"team": (string)[],"weekly_by": string,"weekly_decisions": number,"weekly_done_at": string,"weekly_id": string,"weekly_problems": number
            }[]
                           },
"undo_import":
{ Args: { "p_import": string }; Returns: number
                           },
"undo_lead_import":
{ Args: { "p_import": string }; Returns: number
                           },
"undo_trello_import":
{ Args: { "p_id": string }; Returns: undefined
                           },
"unlink_creative_ad":
{ Args: { "p_ad": string,"p_library": string }; Returns: undefined
                           },
"user_effective_permissions":
{ Args: { "p_user": string }; Returns: {
              "permission_key": string,"scope": Database["public"]['Enums']["permission_scope"]
            }[]
                           },
"wa_ad_referral":
{ Args: { "p_chat": string,"p_connection": string,"p_ctwa": string,"p_headline": string,"p_source_id": string,"p_url": string }; Returns: string
                           },
"wa_conversation_phone":
{ Args: { "p_chat": string,"p_connection": string,"p_phone": string }; Returns: undefined
                           },
"wa_import_chat":
{ Args: { "p_chat": string,"p_connection": string,"p_kind": string,"p_messages": Json,"p_name": string,"p_phone": string }; Returns: number
                           },
"whatsapp_status":
{ Args: Record<PropertyKey, never>; Returns: {
              "base_url": string,"connected_by_name": string,"id": string,"last_error": string,"last_event_at": string,"me_id": string,"me_name": string,"session": string,"status": string,"updated_at": string
            }[]
                           }
          }
          Enums: {
            "invitation_status": "pendente"|"aceito"|"cancelado","override_effect": "grant"|"deny","permission_scope": "own"|"clients"|"sector"|"all"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "invitation_status": ["pendente", "aceito", "cancelado"],"override_effect": ["grant", "deny"],"permission_scope": ["own", "clients", "sector", "all"]
          }
        }
} as const
