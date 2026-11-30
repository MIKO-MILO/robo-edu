"use client";

import * as React from "react";
import {
  HugeiconsIcon,
  type HugeiconsProps,
  type IconSvgElement,
} from "@hugeicons/react";
import {
  Alert02Icon as Huge_Alert02Icon,
  AlertCircleIcon as Huge_AlertCircleIcon,
  Analytics01Icon as Huge_Analytics01Icon,
  ArrowDown01Icon as Huge_ArrowDown01Icon,
  ArrowDown02Icon as Huge_ArrowDown02Icon,
  ArrowLeft01Icon as Huge_ArrowLeft01Icon,
  ArrowLeft02Icon as Huge_ArrowLeft02Icon,
  ArrowLeftRightIcon as Huge_ArrowLeftRightIcon,
  ArrowRight01Icon as Huge_ArrowRight01Icon,
  ArrowRight02Icon as Huge_ArrowRight02Icon,
  ArrowUp01Icon as Huge_ArrowUp01Icon,
  ArrowUp02Icon as Huge_ArrowUp02Icon,
  ArrowUpDownIcon as Huge_ArrowUpDownIcon,
  ArrowUpRight01Icon as Huge_ArrowUpRight01Icon,
  Attachment01Icon as Huge_Attachment01Icon,
  Award01Icon as Huge_Award01Icon,
  BanknoteIcon as Huge_BanknoteIcon,
  BarChartIcon as Huge_BarChartIcon,
  BookOpen01Icon as Huge_BookOpen01Icon,
  Bookmark02Icon as Huge_Bookmark02Icon,
  BookmarkCheck01Icon as Huge_BookmarkCheck01Icon,
  Building01Icon as Huge_Building01Icon,
  Building02Icon as Huge_Building02Icon,
  BulbIcon as Huge_BulbIcon,
  Calendar01Icon as Huge_Calendar01Icon,
  Calendar03Icon as Huge_Calendar03Icon,
  CallIcon as Huge_CallIcon,
  Camera01Icon as Huge_Camera01Icon,
  Cancel01Icon as Huge_Cancel01Icon,
  CancelCircleIcon as Huge_CancelCircleIcon,
  CheckIcon as Huge_CheckIcon,
  CheckmarkBadge01Icon as Huge_CheckmarkBadge01Icon,
  CheckmarkCircle01Icon as Huge_CheckmarkCircle01Icon,
  CheckmarkCircle02Icon as Huge_CheckmarkCircle02Icon,
  Clock01Icon as Huge_Clock01Icon,
  Comment01Icon as Huge_Comment01Icon,
  Copy01Icon as Huge_Copy01Icon,
  CpuIcon as Huge_CpuIcon,
  CreditCardIcon as Huge_CreditCardIcon,
  CrownIcon as Huge_CrownIcon,
  DashboardSquare01Icon as Huge_DashboardSquare01Icon,
  Delete02Icon as Huge_Delete02Icon,
  DeliveryTruck01Icon as Huge_DeliveryTruck01Icon,
  DollarCircleIcon as Huge_DollarCircleIcon,
  DollarIcon as Huge_DollarIcon,
  Download01Icon as Huge_Download01Icon,
  DragDropVerticalIcon as Huge_DragDropVerticalIcon,
  FavouriteIcon as Huge_FavouriteIcon,
  File01Icon as Huge_File01Icon,
  FileUnknownIcon as Huge_FileUnknownIcon,
  Film01Icon as Huge_Film01Icon,
  FilterIcon as Huge_FilterIcon,
  FireIcon as Huge_FireIcon,
  FlashIcon as Huge_FlashIcon,
  FlaskConicalIcon as Huge_FlaskConicalIcon,
  FloppyDiskIcon as Huge_FloppyDiskIcon,
  GavelIcon as Huge_GavelIcon,
  Globe02Icon as Huge_Globe02Icon,
  GraduationScrollIcon as Huge_GraduationScrollIcon,
  HelpCircleIcon as Huge_HelpCircleIcon,
  HistoryIcon as Huge_HistoryIcon,
  Home01Icon as Huge_Home01Icon,
  HourglassIcon as Huge_HourglassIcon,
  IdentityCardIcon as Huge_IdentityCardIcon,
  Image01Icon as Huge_Image01Icon,
  Image02Icon as Huge_Image02Icon,
  ImageAdd01Icon as Huge_ImageAdd01Icon,
  InboxIcon as Huge_InboxIcon,
  InformationCircleIcon as Huge_InformationCircleIcon,
  Invoice01Icon as Huge_Invoice01Icon,
  LandmarkIcon as Huge_LandmarkIcon,
  Layers01Icon as Huge_Layers01Icon,
  Layout01Icon as Huge_Layout01Icon,
  Link01Icon as Huge_Link01Icon,
  LinkSquare01Icon as Huge_LinkSquare01Icon,
  Loading03Icon as Huge_Loading03Icon,
  Location01Icon as Huge_Location01Icon,
  Logout01Icon as Huge_Logout01Icon,
  Mail01Icon as Huge_Mail01Icon,
  MailValidation01Icon as Huge_MailValidation01Icon,
  Maximize01Icon as Huge_Maximize01Icon,
  Menu01Icon as Huge_Menu01Icon,
  Message01Icon as Huge_Message01Icon,
  MessageSquareWarningIcon as Huge_MessageSquareWarningIcon,
  MinusSignIcon as Huge_MinusSignIcon,
  MoreHorizontalIcon as Huge_MoreHorizontalIcon,
  Notification01Icon as Huge_Notification01Icon,
  PackageIcon as Huge_PackageIcon,
  PackageOpenIcon as Huge_PackageOpenIcon,
  PackageProcessIcon as Huge_PackageProcessIcon,
  PackageSearchIcon as Huge_PackageSearchIcon,
  PauseIcon as Huge_PauseIcon,
  PencilEdit01Icon as Huge_PencilEdit01Icon,
  PencilEdit02Icon as Huge_PencilEdit02Icon,
  PieChartIcon as Huge_PieChartIcon,
  PlayCircleIcon as Huge_PlayCircleIcon,
  PlayIcon as Huge_PlayIcon,
  PlusSignCircleIcon as Huge_PlusSignCircleIcon,
  PlusSignIcon as Huge_PlusSignIcon,
  PreferenceHorizontalIcon as Huge_PreferenceHorizontalIcon,
  QrCodeIcon as Huge_QrCodeIcon,
  QuoteDownIcon as Huge_QuoteDownIcon,
  RefreshIcon as Huge_RefreshIcon,
  Robot01Icon as Huge_Robot01Icon,
  RotateLeft01Icon as Huge_RotateLeft01Icon,
  Search01Icon as Huge_Search01Icon,
  SentIcon as Huge_SentIcon,
  Settings01Icon as Huge_Settings01Icon,
  Share01Icon as Huge_Share01Icon,
  Shield01Icon as Huge_Shield01Icon,
  ShieldAlertIcon as Huge_ShieldAlertIcon,
  ShieldCheckIcon as Huge_ShieldCheckIcon,
  ShoppingBag01Icon as Huge_ShoppingBag01Icon,
  ShoppingBasketAdd01Icon as Huge_ShoppingBasketAdd01Icon,
  SmartPhone01Icon as Huge_SmartPhone01Icon,
  SmileIcon as Huge_SmileIcon,
  Sorting01Icon as Huge_Sorting01Icon,
  SparklesIcon as Huge_SparklesIcon,
  SquareLock01Icon as Huge_SquareLock01Icon,
  StarHalfIcon as Huge_StarHalfIcon,
  StarIcon as Huge_StarIcon,
  Store01Icon as Huge_Store01Icon,
  Tag01Icon as Huge_Tag01Icon,
  TickDouble01Icon as Huge_TickDouble01Icon,
  Ticket01Icon as Huge_Ticket01Icon,
  TradeDownIcon as Huge_TradeDownIcon,
  TradeUpIcon as Huge_TradeUpIcon,
  TrophyIcon as Huge_TrophyIcon,
  UnavailableIcon as Huge_UnavailableIcon,
  Upload01Icon as Huge_Upload01Icon,
  User02Icon as Huge_User02Icon,
  UserCheck01Icon as Huge_UserCheck01Icon,
  UserCircle02Icon as Huge_UserCircle02Icon,
  UserGroupIcon as Huge_UserGroupIcon,
  UserRemove01Icon as Huge_UserRemove01Icon,
  Video01Icon as Huge_Video01Icon,
  ViewIcon as Huge_ViewIcon,
  ViewOffSlashIcon as Huge_ViewOffSlashIcon,
  Wallet01Icon as Huge_Wallet01Icon,
  Wrench01Icon as Huge_Wrench01Icon,
  ZoomInAreaIcon as Huge_ZoomInAreaIcon,
  ZoomOutAreaIcon as Huge_ZoomOutAreaIcon,
} from "@hugeicons/core-free-icons";

export interface IconProps extends Omit<HugeiconsProps, "icon" | "strokeWidth"> {
  className?: string;
  size?: number | string;
  strokeWidth?: number | string;
}

export type IconComponent = React.ForwardRefExoticComponent<
  IconProps & React.RefAttributes<SVGSVGElement>
>;

export type LucideIcon = IconComponent;
export type LucideProps = IconProps;

function createIcon(iconData: IconSvgElement, displayName: string): IconComponent {
  const Component = React.forwardRef<SVGSVGElement, IconProps>(
    ({ size, strokeWidth = 2, className, ...props }, ref) => {
      const parsedStrokeWidth =
        typeof strokeWidth === "string" ? parseFloat(strokeWidth) || 2 : strokeWidth;
      return (
        <HugeiconsIcon
          ref={ref}
          icon={iconData}
          size={size}
          strokeWidth={parsedStrokeWidth}
          className={className}
          {...props}
        />
      );
    }
  );
  Component.displayName = displayName;
  return Component;
}

// Icon mappings (Hugeicons adapter with Lucide-compatible interface)
export const ShoppingCart = createIcon(Huge_ShoppingBasketAdd01Icon, "ShoppingCart");
export const ShoppingCartIcon = createIcon(Huge_ShoppingBasketAdd01Icon, "ShoppingCartIcon");
export const ShoppingBag = createIcon(Huge_ShoppingBag01Icon, "ShoppingBag");
export const ShoppingBagIcon = createIcon(Huge_ShoppingBag01Icon, "ShoppingBagIcon");
export const User = createIcon(Huge_User02Icon, "User");
export const UserIcon = createIcon(Huge_User02Icon, "UserIcon");
export const UserCircle = createIcon(Huge_UserCircle02Icon, "UserCircle");
export const UserCheck = createIcon(Huge_UserCheck01Icon, "UserCheck");
export const UserX = createIcon(Huge_UserRemove01Icon, "UserX");
export const Users = createIcon(Huge_UserGroupIcon, "Users");
export const Loader2 = createIcon(Huge_Loading03Icon, "Loader2");
export const Loader2Icon = createIcon(Huge_Loading03Icon, "Loader2Icon");
export const CircleDashed = createIcon(Huge_Loading03Icon, "CircleDashed");
export const Trash2 = createIcon(Huge_Delete02Icon, "Trash2");
export const Trash2Icon = createIcon(Huge_Delete02Icon, "Trash2Icon");
export const Pencil = createIcon(Huge_PencilEdit02Icon, "Pencil");
export const PencilIcon = createIcon(Huge_PencilEdit02Icon, "PencilIcon");
export const Edit2 = createIcon(Huge_PencilEdit02Icon, "Edit2");
export const Edit2Icon = createIcon(Huge_PencilEdit02Icon, "Edit2Icon");
export const Edit3 = createIcon(Huge_PencilEdit01Icon, "Edit3");
export const Save = createIcon(Huge_FloppyDiskIcon, "Save");
export const SaveIcon = createIcon(Huge_FloppyDiskIcon, "SaveIcon");
export const ArrowLeft = createIcon(Huge_ArrowLeft02Icon, "ArrowLeft");
export const ArrowLeftIcon = createIcon(Huge_ArrowLeft02Icon, "ArrowLeftIcon");
export const ArrowRight = createIcon(Huge_ArrowRight02Icon, "ArrowRight");
export const ArrowRightIcon = createIcon(Huge_ArrowRight02Icon, "ArrowRightIcon");
export const ArrowUp = createIcon(Huge_ArrowUp02Icon, "ArrowUp");
export const ArrowUpIcon = createIcon(Huge_ArrowUp02Icon, "ArrowUpIcon");
export const ArrowDown = createIcon(Huge_ArrowDown02Icon, "ArrowDown");
export const ArrowDownIcon = createIcon(Huge_ArrowDown02Icon, "ArrowDownIcon");
export const ArrowUpDown = createIcon(Huge_ArrowUpDownIcon, "ArrowUpDown");
export const ArrowLeftRight = createIcon(Huge_ArrowLeftRightIcon, "ArrowLeftRight");
export const ArrowUpRight = createIcon(Huge_ArrowUpRight01Icon, "ArrowUpRight");
export const ChevronLeft = createIcon(Huge_ArrowLeft01Icon, "ChevronLeft");
export const ChevronLeftIcon = createIcon(Huge_ArrowLeft01Icon, "ChevronLeftIcon");
export const ChevronRight = createIcon(Huge_ArrowRight01Icon, "ChevronRight");
export const ChevronRightIcon = createIcon(Huge_ArrowRight01Icon, "ChevronRightIcon");
export const ChevronUp = createIcon(Huge_ArrowUp01Icon, "ChevronUp");
export const ChevronUpIcon = createIcon(Huge_ArrowUp01Icon, "ChevronUpIcon");
export const ChevronDown = createIcon(Huge_ArrowDown01Icon, "ChevronDown");
export const ChevronDownIcon = createIcon(Huge_ArrowDown01Icon, "ChevronDownIcon");
export const ChevronsUpDown = createIcon(Huge_Sorting01Icon, "ChevronsUpDown");
export const Check = createIcon(Huge_CheckIcon, "Check");
export const CheckIcon = createIcon(Huge_CheckIcon, "CheckIcon");
export const CheckCircle = createIcon(Huge_CheckmarkCircle01Icon, "CheckCircle");
export const CheckCircleIcon = createIcon(Huge_CheckmarkCircle01Icon, "CheckCircleIcon");
export const CheckCircle2 = createIcon(Huge_CheckmarkCircle02Icon, "CheckCircle2");
export const CheckCircle2Icon = createIcon(Huge_CheckmarkCircle02Icon, "CheckCircle2Icon");
export const CheckCheck = createIcon(Huge_TickDouble01Icon, "CheckCheck");
export const AlertCircle = createIcon(Huge_AlertCircleIcon, "AlertCircle");
export const AlertCircleIcon = createIcon(Huge_AlertCircleIcon, "AlertCircleIcon");
export const AlertTriangle = createIcon(Huge_Alert02Icon, "AlertTriangle");
export const AlertTriangleIcon = createIcon(Huge_Alert02Icon, "AlertTriangleIcon");
export const Info = createIcon(Huge_InformationCircleIcon, "Info");
export const InfoIcon = createIcon(Huge_InformationCircleIcon, "InfoIcon");
export const HelpCircle = createIcon(Huge_HelpCircleIcon, "HelpCircle");
export const HelpCircleIcon = createIcon(Huge_HelpCircleIcon, "HelpCircleIcon");
export const X = createIcon(Huge_Cancel01Icon, "X");
export const XIcon = createIcon(Huge_Cancel01Icon, "XIcon");
export const XCircle = createIcon(Huge_CancelCircleIcon, "XCircle");
export const XCircleIcon = createIcon(Huge_CancelCircleIcon, "XCircleIcon");
export const Ban = createIcon(Huge_UnavailableIcon, "Ban");
export const Plus = createIcon(Huge_PlusSignIcon, "Plus");
export const PlusIcon = createIcon(Huge_PlusSignIcon, "PlusIcon");
export const PlusCircle = createIcon(Huge_PlusSignCircleIcon, "PlusCircle");
export const PlusCircleIcon = createIcon(Huge_PlusSignCircleIcon, "PlusCircleIcon");
export const Minus = createIcon(Huge_MinusSignIcon, "Minus");
export const MinusIcon = createIcon(Huge_MinusSignIcon, "MinusIcon");
export const Search = createIcon(Huge_Search01Icon, "Search");
export const SearchIcon = createIcon(Huge_Search01Icon, "SearchIcon");
export const Filter = createIcon(Huge_FilterIcon, "Filter");
export const SlidersHorizontal = createIcon(Huge_PreferenceHorizontalIcon, "SlidersHorizontal");
export const SlidersHorizontalIcon = createIcon(Huge_PreferenceHorizontalIcon, "SlidersHorizontalIcon");
export const MoreHorizontal = createIcon(Huge_MoreHorizontalIcon, "MoreHorizontal");
export const Menu = createIcon(Huge_Menu01Icon, "Menu");
export const Home = createIcon(Huge_Home01Icon, "Home");
export const Eye = createIcon(Huge_ViewIcon, "Eye");
export const EyeIcon = createIcon(Huge_ViewIcon, "EyeIcon");
export const EyeOff = createIcon(Huge_ViewOffSlashIcon, "EyeOff");
export const Lock = createIcon(Huge_SquareLock01Icon, "Lock");
export const LockIcon = createIcon(Huge_SquareLock01Icon, "LockIcon");
export const LogOut = createIcon(Huge_Logout01Icon, "LogOut");
export const Mail = createIcon(Huge_Mail01Icon, "Mail");
export const MailIcon = createIcon(Huge_Mail01Icon, "MailIcon");
export const MailCheck = createIcon(Huge_MailValidation01Icon, "MailCheck");
export const Bell = createIcon(Huge_Notification01Icon, "Bell");
export const Star = createIcon(Huge_StarIcon, "Star");
export const StarIcon = createIcon(Huge_StarIcon, "StarIcon");
export const StarHalf = createIcon(Huge_StarHalfIcon, "StarHalf");
export const Heart = createIcon(Huge_FavouriteIcon, "Heart");
export const Copy = createIcon(Huge_Copy01Icon, "Copy");
export const Share = createIcon(Huge_Share01Icon, "Share");
export const ExternalLink = createIcon(Huge_LinkSquare01Icon, "ExternalLink");
export const Link = createIcon(Huge_Link01Icon, "Link");
export const Calendar = createIcon(Huge_Calendar03Icon, "Calendar");
export const CalendarClock = createIcon(Huge_Calendar01Icon, "CalendarClock");
export const Clock = createIcon(Huge_Clock01Icon, "Clock");
export const Timer = createIcon(Huge_HourglassIcon, "Timer");
export const MapPin = createIcon(Huge_Location01Icon, "MapPin");
export const MapPinIcon = createIcon(Huge_Location01Icon, "MapPinIcon");
export const Phone = createIcon(Huge_CallIcon, "Phone");
export const Send = createIcon(Huge_SentIcon, "Send");
export const Download = createIcon(Huge_Download01Icon, "Download");
export const Upload = createIcon(Huge_Upload01Icon, "Upload");
export const UploadIcon = createIcon(Huge_Upload01Icon, "UploadIcon");
export const RefreshCw = createIcon(Huge_RefreshIcon, "RefreshCw");
export const RefreshCwIcon = createIcon(Huge_RefreshIcon, "RefreshCwIcon");
export const RefreshCcw = createIcon(Huge_RotateLeft01Icon, "RefreshCcw");
export const RotateCcw = createIcon(Huge_RotateLeft01Icon, "RotateCcw");
export const RotateCcwIcon = createIcon(Huge_RotateLeft01Icon, "RotateCcwIcon");
export const History = createIcon(Huge_HistoryIcon, "History");
export const Bot = createIcon(Huge_Robot01Icon, "Bot");
export const Cpu = createIcon(Huge_CpuIcon, "Cpu");
export const Sparkle = createIcon(Huge_SparklesIcon, "Sparkle");
export const Sparkles = createIcon(Huge_SparklesIcon, "Sparkles");
export const BookOpen = createIcon(Huge_BookOpen01Icon, "BookOpen");
export const GraduationCap = createIcon(Huge_GraduationScrollIcon, "GraduationCap");
export const Smile = createIcon(Huge_SmileIcon, "Smile");
export const Flame = createIcon(Huge_FireIcon, "Flame");
export const Zap = createIcon(Huge_FlashIcon, "Zap");
export const Wrench = createIcon(Huge_Wrench01Icon, "Wrench");
export const GripVertical = createIcon(Huge_DragDropVerticalIcon, "GripVertical");
export const Tag = createIcon(Huge_Tag01Icon, "Tag");
export const TagIcon = createIcon(Huge_Tag01Icon, "TagIcon");
export const Ticket = createIcon(Huge_Ticket01Icon, "Ticket");
export const TicketIcon = createIcon(Huge_Ticket01Icon, "TicketIcon");
export const Truck = createIcon(Huge_DeliveryTruck01Icon, "Truck");
export const Package = createIcon(Huge_PackageIcon, "Package");
export const PackageIcon = createIcon(Huge_PackageIcon, "PackageIcon");
export const PackageCheck = createIcon(Huge_PackageProcessIcon, "PackageCheck");
export const PackageOpen = createIcon(Huge_PackageOpenIcon, "PackageOpen");
export const PackageSearch = createIcon(Huge_PackageSearchIcon, "PackageSearch");
export const Store = createIcon(Huge_Store01Icon, "Store");
export const Warehouse = createIcon(Huge_Building01Icon, "Warehouse");
export const Building2 = createIcon(Huge_Building02Icon, "Building2");
export const Landmark = createIcon(Huge_LandmarkIcon, "Landmark");
export const Banknote = createIcon(Huge_BanknoteIcon, "Banknote");
export const CreditCard = createIcon(Huge_CreditCardIcon, "CreditCard");
export const Wallet = createIcon(Huge_Wallet01Icon, "Wallet");
export const CircleDollarSign = createIcon(Huge_DollarCircleIcon, "CircleDollarSign");
export const DollarSign = createIcon(Huge_DollarIcon, "DollarSign");
export const Receipt = createIcon(Huge_Invoice01Icon, "Receipt");
export const Shield = createIcon(Huge_Shield01Icon, "Shield");
export const ShieldCheck = createIcon(Huge_ShieldCheckIcon, "ShieldCheck");
export const ShieldCheckIcon = createIcon(Huge_ShieldCheckIcon, "ShieldCheckIcon");
export const ShieldAlert = createIcon(Huge_ShieldAlertIcon, "ShieldAlert");
export const Award = createIcon(Huge_Award01Icon, "Award");
export const BadgeCheck = createIcon(Huge_CheckmarkBadge01Icon, "BadgeCheck");
export const Trophy = createIcon(Huge_TrophyIcon, "Trophy");
export const Crown = createIcon(Huge_CrownIcon, "Crown");
export const CrownIcon = createIcon(Huge_CrownIcon, "CrownIcon");
export const Gavel = createIcon(Huge_GavelIcon, "Gavel");
export const Image = createIcon(Huge_Image01Icon, "Image");
export const ImageIcon = createIcon(Huge_Image01Icon, "ImageIcon");
export const Images = createIcon(Huge_Image02Icon, "Images");
export const ImagePlus = createIcon(Huge_ImageAdd01Icon, "ImagePlus");
export const Play = createIcon(Huge_PlayIcon, "Play");
export const PlayIcon = createIcon(Huge_PlayIcon, "PlayIcon");
export const PlayCircle = createIcon(Huge_PlayCircleIcon, "PlayCircle");
export const PauseIcon = createIcon(Huge_PauseIcon, "PauseIcon");
export const FilmIcon = createIcon(Huge_Film01Icon, "FilmIcon");
export const VideoIcon = createIcon(Huge_Video01Icon, "VideoIcon");
export const Camera = createIcon(Huge_Camera01Icon, "Camera");
export const Paperclip = createIcon(Huge_Attachment01Icon, "Paperclip");
export const FileText = createIcon(Huge_File01Icon, "FileText");
export const FileImage = createIcon(Huge_Image01Icon, "FileImage");
export const FileQuestion = createIcon(Huge_FileUnknownIcon, "FileQuestion");
export const FileBarChart = createIcon(Huge_Analytics01Icon, "FileBarChart");
export const BarChart3 = createIcon(Huge_BarChartIcon, "BarChart3");
export const PieChart = createIcon(Huge_PieChartIcon, "PieChart");
export const TrendingUp = createIcon(Huge_TradeUpIcon, "TrendingUp");
export const TrendingDown = createIcon(Huge_TradeDownIcon, "TrendingDown");
export const Layers = createIcon(Huge_Layers01Icon, "Layers");
export const LayersIcon = createIcon(Huge_Layers01Icon, "LayersIcon");
export const LayoutDashboard = createIcon(Huge_DashboardSquare01Icon, "LayoutDashboard");
export const LayoutTemplate = createIcon(Huge_Layout01Icon, "LayoutTemplate");
export const Lightbulb = createIcon(Huge_BulbIcon, "Lightbulb");
export const Globe = createIcon(Huge_Globe02Icon, "Globe");
export const Smartphone = createIcon(Huge_SmartPhone01Icon, "Smartphone");
export const QrCode = createIcon(Huge_QrCodeIcon, "QrCode");
export const Quote = createIcon(Huge_QuoteDownIcon, "Quote");
export const Inbox = createIcon(Huge_InboxIcon, "Inbox");
export const InboxIcon = createIcon(Huge_InboxIcon, "InboxIcon");
export const IdCard = createIcon(Huge_IdentityCardIcon, "IdCard");
export const MessageCircle = createIcon(Huge_Message01Icon, "MessageCircle");
export const MessageSquare = createIcon(Huge_Comment01Icon, "MessageSquare");
export const MessageSquareWarning = createIcon(Huge_MessageSquareWarningIcon, "MessageSquareWarning");
export const Settings = createIcon(Huge_Settings01Icon, "Settings");
export const ZoomIn = createIcon(Huge_ZoomInAreaIcon, "ZoomIn");
export const ZoomOut = createIcon(Huge_ZoomOutAreaIcon, "ZoomOut");
export const FlaskConical = createIcon(Huge_FlaskConicalIcon, "FlaskConical");
export const Maximize2 = createIcon(Huge_Maximize01Icon, "Maximize2");
export const Bookmark = createIcon(Huge_Bookmark02Icon, "Bookmark");
export const BookmarkCheck = createIcon(Huge_BookmarkCheck01Icon, "BookmarkCheck");

export { HugeiconsIcon };
