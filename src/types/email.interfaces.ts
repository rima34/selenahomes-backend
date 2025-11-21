interface Attachment {
  filename: string;
  content: string;
  encoding: string;
  cid?: string;
}
export interface Message {
  from: string;
  to: string;
  subject: string;
  html?: string;
  attachments?: Attachment[];
}
