import React from 'react';
import { EventStatus } from '@/types/database';
import {
  FileEdit,
  Clock,
  Search,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Radio,
  CheckCheck,
  ShieldAlert,
  XCircle,
  FileCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface Props {
  status: EventStatus;
  size?: 'sm' | 'md';
}

export function EventStatusBadge({ status, size = 'md' }: Props) {
  switch (status) {
    case 'draft':
      return (
        <Badge variant="outline" size={size}>
          <FileEdit className="w-3 h-3" />
          <span>Draft</span>
        </Badge>
      );
    case 'submitted':
      return (
        <Badge variant="info" size={size}>
          <Clock className="w-3 h-3" />
          <span>Submitted</span>
        </Badge>
      );
    case 'under_review':
      return (
        <Badge variant="warning" size={size}>
          <Search className="w-3 h-3" />
          <span>Under Review</span>
        </Badge>
      );
    case 'changes_requested':
      return (
        <Badge variant="warning" size={size}>
          <AlertTriangle className="w-3 h-3" />
          <span>Changes Requested</span>
        </Badge>
      );
    case 'approved':
      return (
        <Badge variant="success" size={size}>
          <CheckCircle2 className="w-3 h-3" />
          <span>Approved</span>
        </Badge>
      );
    case 'scheduled':
      return (
        <Badge variant="info" size={size}>
          <Calendar className="w-3 h-3" />
          <span>Scheduled</span>
        </Badge>
      );
    case 'live':
      return (
        <Badge variant="danger" size={size}>
          <Radio className="w-3 h-3" />
          <span>Live</span>
        </Badge>
      );
    case 'completed':
      return (
        <Badge variant="purple" size={size}>
          <CheckCheck className="w-3 h-3" />
          <span>Completed</span>
        </Badge>
      );
    case 'proof_pending':
      return (
        <Badge variant="warning" size={size}>
          <AlertTriangle className="w-3 h-3" />
          <span>Proof Pending</span>
        </Badge>
      );
    case 'verification_pending':
      return (
        <Badge variant="info" size={size}>
          <FileCheck className="w-3 h-3" />
          <span>Verification Pending</span>
        </Badge>
      );
    case 'verified':
      return (
        <Badge variant="success" size={size}>
          <CheckCircle2 className="w-3 h-3" />
          <span>Verified</span>
        </Badge>
      );
    case 'rejected':
      return (
        <Badge variant="danger" size={size}>
          <XCircle className="w-3 h-3" />
          <span>Rejected</span>
        </Badge>
      );
    case 'cancelled':
      return (
        <Badge variant="outline" size={size}>
          <ShieldAlert className="w-3 h-3" />
          <span>Cancelled</span>
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" size={size}>
          {status}
        </Badge>
      );
  }
}
