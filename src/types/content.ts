export type ContentStatus = "draft" | "scheduled" | "published" | "archived";
export type CommunityStatus = "pending" | "approved" | "rejected" | "archived";
export type AuthorDisplayType = "real_name" | "first_name" | "anonymous";
export type ShopProductStatus = "draft" | "published" | "archived";
export type ShopOrderStatus = "pending" | "paid" | "failed" | "cancelled" | "fulfilled" | "refunded";

export type PodcastSeason = {
  id: string;
  title: string;
  season_number: number;
  description: string | null;
  cover_image: string | null;
  status: ContentStatus;
};

export type PodcastLinkCard = {
  label: string;
  url: string;
  description: string | null;
  type: "link" | "spotify" | "podimo" | "apple" | "book" | "donation";
};

export type PodcastTranscriptStatus = "missing" | "processing" | "ready" | "failed";

export type PodcastTranscriptSegment = {
  start: number;
  end: number;
  text: string;
};

export type PodcastEpisode = {
  id: string;
  title: string;
  slug: string;
  season_number: number;
  episode_number: number;
  short_intro: string | null;
  description: string | null;
  audio_file_url: string | null;
  spotify_url: string | null;
  podimo_url: string | null;
  apple_podcast_url: string | null;
  image_url: string | null;
  publication_date: string | null;
  next_episode_date: string | null;
  duration: string | null;
  link_cards: PodcastLinkCard[];
  transcript_status: PodcastTranscriptStatus;
  transcript_language: string | null;
  transcript_segments: PodcastTranscriptSegment[];
  transcript_vtt_url: string | null;
  transcript_operation_name: string | null;
  transcript_generated_at: string | null;
  featured_latest: boolean;
  status: ContentStatus;
  created_at?: string;
  updated_at?: string;
};

export type CommunityCategory = {
  id: string;
  title: string;
  slug: string;
  description: string;
  icon: "heart" | "users" | "user" | "leaf" | "message" | "star" | "shield";
  display_order: number;
};

export type CommunityPost = {
  id: string;
  user_id?: string | null;
  author_name: string | null;
  author_display_type: AuthorDisplayType;
  author_avatar_url?: string | null;
  title: string;
  slug: string;
  body: string;
  image_url: string | null;
  category: string;
  post_type?: "story" | "question" | "tip" | "link";
  resource_url?: string | null;
  resource_label?: string | null;
  tags: string[];
  target_group: string | null;
  created_at: string;
  updated_at?: string;
  status: CommunityStatus;
  reply_count: number;
  support_count: number;
  has_supported?: boolean;
  replies?: CommunityReply[];
};

export type CommunityReply = {
  id: string;
  post_id: string;
  user_id?: string | null;
  parent_reply_id?: string | null;
  author_name: string | null;
  author_display_type: AuthorDisplayType;
  author_avatar_url?: string | null;
  body: string;
  created_at: string;
  status: CommunityStatus;
  replies?: CommunityReply[];
};

export type CommunityProfile = {
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  cover_url?: string | null;
  bio?: string | null;
  profile_details?: CommunityProfileDetails | null;
  is_discoverable: boolean;
  created_at?: string;
  updated_at?: string;
};

export type CommunityProfileDetails = {
  category?: string;
  pronouns?: string;
  hometown?: string;
  current_city?: string;
  relationship_status?: string;
  job_title?: string;
  employer?: string;
  education?: string;
  hobbies?: string;
  interests?: string;
  places?: string;
  website?: string;
  contact_email?: string;
  phone?: string;
  instagram?: string;
  facebook?: string;
  tiktok?: string;
};

export type CommunityProfilePhoto = {
  id: string;
  user_id: string;
  album_id?: string | null;
  image_url: string;
  caption: string | null;
  alt_text?: string | null;
  visibility?: "private" | "connections" | "community";
  status?: "active" | "hidden" | "archived";
  display_order: number;
  created_at: string;
  updated_at?: string;
  community_profile_albums?: CommunityProfileAlbum | CommunityProfileAlbum[] | null;
};

export type CommunityProfileAlbum = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  visibility: "private" | "connections" | "community";
  cover_image_url: string | null;
  created_at: string;
  updated_at: string;
};

export type CommunityProfileEvent = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  location: string | null;
  starts_at: string;
  ends_at?: string | null;
  image_url: string | null;
  visibility?: "private" | "connections" | "community";
  status?: "active" | "archived";
  reminder_enabled?: boolean;
  reminder_note?: string | null;
  created_at: string;
  updated_at?: string;
};

export type CommunityPulseLayer = {
  id: string;
  kind: "text" | "image";
  text?: string;
  image_url?: string;
  x: number;
  y: number;
  size: number;
  color: string;
  rotation: number;
  animation: "fade" | "float" | "pulse" | "rise" | "still";
  align?: "left" | "center" | "right";
  fontFamily?: "brand" | "display" | "serif" | "mono";
};

export type CommunityPulseMediaItem = {
  id: string;
  type: "image" | "video" | "audio" | "gif" | "icon";
  url: string;
  provider: "upload" | "unsplash" | "giphy" | "icons8";
  cropX: number;
  cropY: number;
  zoom: number;
  alt: string;
  attributionName?: string;
  attributionUrl?: string;
  downloadLocation?: string;
};

export type CommunityPulseMediaManifest = {
  layout: "single" | "split" | "grid";
  items: CommunityPulseMediaItem[];
};

export type CommunityPulseMoment = {
  id: string;
  user_id: string;
  title: string;
  body: string | null;
  image_url: string | null;
  background_color: string;
  background_style?: "solid-pine" | "solid-sage" | "solid-sand" | "solid-gold" | "gradient-sage-dusk" | "gradient-pine-light" | "gradient-sand-glow" | "gradient-evening";
  animation: "fade" | "float" | "pulse" | "rise" | "still";
  visibility: "private" | "connections" | "community";
  status: "draft" | "published" | "archived";
  layers: CommunityPulseLayer[];
  media_manifest?: CommunityPulseMediaManifest;
  ai_prompt: string | null;
  ai_generation_id: string | null;
  ai_generation_status: "not_requested" | "requested" | "draft_ready" | "complete" | "failed";
  ai_estimated_price_cents: number;
  ai_payment_status: "not_required" | "pending" | "paid" | "failed";
  ai_render_orientation?: "vertical_reel";
  stripe_payment_link?: string | null;
  stripe_buy_button_id?: string | null;
  created_at: string;
  updated_at: string;
  community_profiles?: CommunityProfile | CommunityProfile[] | null;
  reaction_count?: number;
  save_count?: number;
  has_reacted?: boolean;
  has_saved?: boolean;
};

export type CommunityFriendship = {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: "pending" | "accepted" | "declined";
  created_at: string;
  updated_at: string;
};

export type CommunityMessage = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

export type CommunityConversationParticipant = {
  conversation_id: string;
  user_id: string;
  last_read_at: string | null;
  created_at: string;
  community_profiles?: CommunityProfile | CommunityProfile[] | null;
};

export type CommunityConversation = {
  id: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  community_conversation_participants?: CommunityConversationParticipant[];
  community_messages?: CommunityMessage[];
};

export type HostProfile = {
  id: string;
  name: string;
  role: string | null;
  image_url: string | null;
  bio: string | null;
  personal_motivation: string | null;
  display_order: number;
  status: ContentStatus;
};

export type FAQ = {
  id: string;
  question: string;
  answer: string;
  category: string | null;
  display_order: number;
  status: ContentStatus;
};

export type SocialLinks = {
  instagram_url: string | null;
  facebook_url: string | null;
  tiktok_url: string | null;
  spotify_url: string | null;
  youtube_music_url: string | null;
  podimo_url: string | null;
  apple_podcast_url: string | null;
};

export type SiteHeroSlide = {
  id: string;
  image: string;
  mobileImage: string;
  imageAlt: string;
  slogan: [string, string];
  mobileSlogan: [string] | [string, string];
  hideCopy: boolean;
  enabled: boolean;
};

export type SiteContentSettings = {
  heroSlides: SiteHeroSlide[];
  hostsTitle: string;
  communityKicker: string;
  communityTitle: string;
  communityBody: string;
  communityCtaLabel: string;
  ayaTitle: string;
  ayaBody: string;
  ayaCtaLine: string;
  ayaSecondaryLabel: string;
  ayaPrimaryLabel: string;
  interviewsTitle: string;
  interviewsIntro: string;
  communityHeroLine1: string;
  communityHeroLine2: string;
  communityHeroLine3: string;
  communityFeedKicker: string;
  communityFeedTitle: string;
  communityEmptyTitle: string;
  communityEmptyBody: string;
};

export type SiteSettings = {
  logo_url: string | null;
  homepage_intro: string | null;
  social_links: SocialLinks;
  content: SiteContentSettings;
};

export type SectionDesignKey =
  | "hero"
  | "signup"
  | "podcast"
  | "themes"
  | "community"
  | "aya"
  | "hosts";

export type SectionDesignSettings = {
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  fontFamily: "brand" | "display" | "handwritten";
  fontScale: "compact" | "normal" | "large";
  spacing: "compact" | "normal" | "spacious";
  maxWidth: "standard" | "wide" | "full";
  minHeight: "auto" | "focus" | "screen";
  layout: "default" | "centered" | "split" | "dense";
};

export type SiteDesignSettings = Partial<Record<SectionDesignKey, Partial<SectionDesignSettings>>>;

export type SponsorLogo = {
  id: string;
  name: string;
  logo_url: string;
  website_url: string | null;
  display_order: number;
  status: ContentStatus;
};

export type ShopProductCategory = "kaarsen" | "geschenk" | "aandenken";

export type ShopProductSpec = {
  label: string;
  value: string;
};

export type ShopProduct = {
  id: string;
  title: string;
  slug: string;
  subtitle?: string | null;
  edition_label?: string | null;
  category?: ShopProductCategory | null;
  description: string | null;
  short_description: string | null;
  image_url: string | null;
  image_alt?: string | null;
  specs?: ShopProductSpec[] | null;
  price_cents: number;
  currency: string;
  inventory_count: number | null;
  stripe_price_id: string | null;
  stripe_product_id: string | null;
  status: ShopProductStatus;
  featured: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
};

export type ShopOrderItem = {
  product_id: string;
  slug?: string;
  title: string;
  quantity: number;
  unit_amount_cents: number;
  currency: string;
  image_url?: string | null;
};

export type ShopShippingAddress = {
  recipient_name: string;
  street: string;
  postal_code: string;
  city: string;
  country: string;
};

export type ShopOrder = {
  id: string;
  customer_email: string | null;
  customer_name?: string | null;
  status: ShopOrderStatus;
  subtotal_cents?: number;
  shipping_cents?: number;
  total_cents: number;
  currency: string;
  is_gift?: boolean;
  gift_message?: string | null;
  shipping_address?: ShopShippingAddress | null;
  idempotency_key?: string | null;
  stripe_checkout_session_id: string | null;
  stripe_payment_intent_id: string | null;
  items: ShopOrderItem[];
  created_at: string;
  updated_at: string;
  customer_id?: string | null;
  shipping_status?: string | null;
  tracking_code?: string | null;
  fulfillment_notes?: string | null;
  return_requested_at?: string | null;
};

export type AdminOrder = ShopOrder;

export type AdminCustomer = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  status: "active" | "needs_follow_up" | "vip";
  created_at: string;
  updated_at: string;
  last_order_at: string | null;
  order_count: number;
  total_spent_cents: number;
  note: string | null;
  source: string | null;
};

export type AdminReturn = {
  id: string;
  order_id: string;
  customer_email: string | null;
  customer_name: string | null;
  reason: string | null;
  status: "requested" | "approved" | "rejected" | "completed";
  created_at: string;
  updated_at: string;
  notes: string | null;
};

export type AdminReview = {
  id: string;
  order_id: string | null;
  customer_email: string | null;
  customer_name: string | null;
  rating: number;
  title: string | null;
  body: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  updated_at: string;
};

export type AdminLogisticsEvent = {
  id: string;
  order_id: string;
  event_type: string;
  message: string | null;
  carrier: string | null;
  tracking_code: string | null;
  created_at: string;
};

export type AdminServiceQuestion = {
  id: string;
  customer_email: string | null;
  customer_name: string | null;
  subject: string | null;
  message: string | null;
  status: "new" | "in_progress" | "resolved";
  created_at: string;
  updated_at: string;
};

export type ShopSettings = {
  id: "main";
  eyebrow: string;
  title: string;
  intro: string;
  service_points: string[];
  checkout_note: string | null;
  updated_at?: string;
};

export type ThemeArticleBlock =
  | {
      type: "paragraph";
      content: string;
    }
  | {
      type: "list";
      items: string[];
    };

export type ThemeArticleSection = {
  heading: string;
  blocks: ThemeArticleBlock[];
};

export type ThemeArticleSeo = {
  title: string;
  metaDescription: string;
  slug: string;
  cardText: string;
};

export type ThemeArticle = {
  slug: string;
  title: string;
  intro: string[];
  sections: ThemeArticleSection[];
  seo: ThemeArticleSeo;
};

// Admin/database row for theme articles managed via the admin portal.
export type ThemeArticleRecord = {
  id: string;
  slug: string;
  title: string;
  body_markdown: string;
  seo_title: string;
  meta_description: string;
  card_text: string;
  display_order: number;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
};

// Audience / subscribers managed via the admin portal.
export type EpisodeSignup = {
  id: string;
  name: string;
  email: string;
  source: string;
  status: string;
  created_at: string;
};

export type InterviewSubscriber = {
  id: string;
  name: string | null;
  email: string;
  interview_id: string | null;
  created_at: string | null;
};

export type PushSubscriberStats = {
  total: number;
  enabled: number;
};

// Governance / stichting content managed via the admin portal.
export type BoardMemberRecord = {
  id: string;
  name: string;
  full_name: string;
  role: string;
  tagline: string;
  image_url: string | null;
  image_alt: string | null;
  object_position: string | null;
  display_order: number;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
};

export type GovernanceFactGroup = "organisation" | "contact" | "banking";

export type GovernanceFactRecord = {
  id: string;
  group: GovernanceFactGroup;
  label: string;
  value: string;
  copy: boolean;
  copy_value: string | null;
  hint: string | null;
  href: string | null;
  display_order: number;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
};

export type AdminUserRole = "super_admin" | "admin" | "editor" | "moderator";

export type AdminUser = {
  id: string;
  email: string;
  role: AdminUserRole;
  user_id: string | null;
  created_at: string;
  updated_at: string;
};

export type LegalDocument = {
  id: string;
  title: string;
  slug: string;
  content: string;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
};

export type MarketingItemStatus = "draft" | "needs_text" | "review" | "scheduled";

export type MarketingItem = {
  id: string;
  date: string;
  channel: string;
  title: string;
  status: MarketingItemStatus;
  created_at: string;
  updated_at: string;
};

export type AISettings = {
  id: string;
  text_prompt: string;
  image_prompt: string;
  tone_warmth: number;
  tone_directness: number;
  tone_hopeful: number;
  created_at: string;
  updated_at: string;
};

export type Automation = {
  id: string;
  trigger_event: string;
  action_type: string;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type { Interview, InterviewComment, InterviewEngagement } from "./interview";
