/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { 
  Customer, 
  Review, 
  ReviewRequest, 
  Task, 
  GBPPost, 
  QA, 
  AuditHistory, 
  Competitor, 
  AppNotification, 
  Log, 
  AppSettings,
  GBPBusinessProfile
} from '../src/types';

const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

// Ensure data directory exists
if (!fs.existsSync(path.join(process.cwd(), 'data'))) {
  fs.mkdirSync(path.join(process.cwd(), 'data'), { recursive: true });
}

interface DatabaseSchema {
  customers: Customer[];
  reviews: Review[];
  reviewRequests: ReviewRequest[];
  tasks: Task[];
  posts: GBPPost[];
  qa: QA[];
  auditHistory: AuditHistory[];
  competitors: Competitor[];
  notifications: AppNotification[];
  logs: Log[];
  settings: AppSettings;
  profile: GBPBusinessProfile;
}

const defaultProfile: GBPBusinessProfile = {
  name: "Savi Painting & Decor Services",
  rating: 4.9,
  reviewsCount: 45,
  category: "Painter",
  address: "PEBBLE PARK HANDEWADI ROAD, Satav Nagar, Hadapsar, Pune, Maharashtra 411028",
  phone: "+91 9673297955",
  website: "https://savipaintingpune.com",
  businessHours: "Open until 10 PM (8:00 AM - 10:00 PM)",
  description: "Pune's premier residential & commercial painting contractors. Providing high-quality interior and exterior painting, waterproofing, royal play textures, wood polishing, metal painting, and ceiling restorations. Proudly serving Hadapsar, Handewadi, Magarpatta, Amanora, Kharadi, NIBM, and surrounding Pune locations."
};

const defaultSettings: AppSettings = {
  language: 'English',
  darkMode: false,
  notificationsEnabled: true,
  autoReviewReminder: true,
  autoWeeklyTask: true,
  businessWebsite: "https://savipaintingpune.com",
  connectedGbp: true,
  googleAccountEmail: "vickysalave05@gmail.com",
  whatsappTemplate: "नमस्कार *{customerName}*! सावी पेंटिंग कडून सदिच्छा. आपल्या घराच्या *{service}* चे काम पूर्ण झाल्याबद्दल धन्यवाद. आमची सेवा आपल्याला कशी वाटली? कृपया १ मिनिट काढून आम्हाला गुगलवर ५-स्टार रिव्ह्यू नक्की द्या: {reviewLink} धन्यवाद!",
  smsTemplate: "Dear {customerName}, thank you for choosing Savi Painting for your {service}. Please rate our service on Google Maps: {reviewLink} - Savi Painting & Decor Services",
  emailTemplate: "Dear {customerName},\n\nThank you for choosing Savi Painting & Decor Services for your recent {service} job.\n\nWe take immense pride in our craftsmanship. If you were happy with our painters and the final finish, please take a quick moment to support our local Pune business by leaving a 5-star review on Google Maps: {reviewLink}\n\nWarm regards,\nSavi Painting Team\n+91 9673297955"
};

const defaultDatabase: DatabaseSchema = {
  customers: [
    {
      id: "cust-1",
      name: "Rahul Deshmukh",
      phone: "+91 9823011223",
      address: "Amanora Park Town, Hadapsar, Pune 411028",
      service: "Interior Painting & Royal Play Finish",
      jobDate: "2026-06-20",
      invoice: "INV-2026-089",
      reviewStatus: "reviewed",
      reminderStatus: "none",
      notes: "Loved the Royal Play metallic texture on the master bedroom wall. Done with high-quality Asian Paints Royale.",
      createdAt: "2026-06-20T10:00:00Z"
    },
    {
      id: "cust-2",
      name: "Amit Shinde",
      phone: "+91 9765412390",
      address: "Pebble Park, Handewadi Road, Hadapsar, Pune 411028",
      service: "Bathroom Waterproofing & Crack Filling",
      jobDate: "2026-06-22",
      invoice: "INV-2026-092",
      reviewStatus: "sent",
      reminderStatus: "sent",
      notes: "Waterproofing completed with Dr. Fixit chemical coating. Follow-up call done on Monday.",
      createdAt: "2026-06-22T14:30:00Z"
    },
    {
      id: "cust-3",
      name: "Priya Kulkarni",
      phone: "+91 8888123456",
      address: "Magarpatta City, Iris, Pune 411013",
      service: "Exterior Painting & Terrace Waterproofing",
      jobDate: "2026-06-25",
      invoice: "INV-2026-095",
      reviewStatus: "pending",
      reminderStatus: "none",
      notes: "Waterproofing completed. Needs WhatsApp review link on Saturday morning.",
      createdAt: "2026-06-25T11:15:00Z"
    },
    {
      id: "cust-4",
      name: "Sanjay Joshi",
      phone: "+91 9545231212",
      address: "NIBM Road, Kondhwa, Pune 411048",
      service: "Wood Polish & Melamine Glossy Finish",
      jobDate: "2026-06-26",
      invoice: "INV-2026-096",
      reviewStatus: "pending",
      reminderStatus: "none",
      notes: "Excellent door staining and wood polishing. Very satisfied customer.",
      createdAt: "2026-06-26T09:00:00Z"
    },
    {
      id: "cust-5",
      name: "Meera Patil",
      phone: "+91 7722009876",
      address: "Wagholi Green Fields, Pune 412207",
      service: "Villas Full Interior Painting",
      jobDate: "2026-06-15",
      invoice: "INV-2026-081",
      reviewStatus: "reviewed",
      reminderStatus: "none",
      notes: "Full luxury paint finish. Left a beautiful 5-star review on Google.",
      createdAt: "2026-06-15T18:00:00Z"
    }
  ],
  reviews: [
    {
      id: "rev-1",
      customerId: "cust-1",
      reviewerName: "Rahul Deshmukh",
      rating: 5,
      comment: "Highly recommend Savi Painting! They did a premium interior painting job at our Amanora apartment. The Royale Play metallic texture looks absolutely stunning.",
      reply: "Thank you Rahul for your valuable feedback! We are thrilled to hear that you loved our Royale Play finish. Looking forward to serving you again!",
      platform: "google",
      date: "2026-06-21",
      createdAt: "2026-06-21T09:12:00Z"
    },
    {
      id: "rev-2",
      customerId: "cust-5",
      reviewerName: "Meera Patil",
      rating: 5,
      comment: "Superb painting job done at our Wagholi Villa! Professional team, minimal dust, completed within 6 days. Best painters in Hadapsar & Pune.",
      reply: "Thank you Meera Ji! Our team always aims to deliver a clean and premium luxury finish. It was a pleasure working at your villa.",
      platform: "google",
      date: "2026-06-17",
      createdAt: "2026-06-17T11:45:00Z"
    },
    {
      id: "rev-3",
      reviewerName: "Vikram R.",
      rating: 4,
      comment: "Excellent waterproofing service. The terrace leakage has completely stopped during this week's Pune rain. Very good work and punctual team.",
      platform: "google",
      date: "2026-06-24",
      createdAt: "2026-06-24T16:20:00Z"
    }
  ],
  reviewRequests: [
    {
      id: "req-1",
      customerId: "cust-1",
      customerName: "Rahul Deshmukh",
      customerPhone: "+91 9823011223",
      type: "whatsapp",
      status: "reviewed",
      reminderSent: false,
      createdAt: "2026-06-20T11:00:00Z"
    },
    {
      id: "req-2",
      customerId: "cust-2",
      customerName: "Amit Shinde",
      customerPhone: "+91 9765412390",
      type: "whatsapp",
      status: "delivered",
      reminderSent: true,
      createdAt: "2026-06-22T15:00:00Z"
    }
  ],
  tasks: [
    {
      id: "task-1",
      title: "Add 5 Luxury Interior Painting Photos",
      description: "Upload high-quality pictures from the Amanora apartment project showing the Royal Play designer wall texture to your Google Business Profile to boost localized engagement.",
      category: "Photos",
      status: "pending",
      priority: "high",
      dueDate: "2026-06-30",
      createdAt: "2026-06-27T08:00:00Z"
    },
    {
      id: "task-2",
      title: "Respond to Vikram's 4-star Google Review",
      description: "Write an optimized response thanking Vikram for his feedback on the terrace waterproofing service in Hadapsar.",
      category: "Reviews",
      status: "pending",
      priority: "medium",
      dueDate: "2026-06-29",
      createdAt: "2026-06-27T08:00:00Z"
    },
    {
      id: "task-3",
      title: "Publish Monsoon Waterproofing Tips Post",
      description: "Generate and schedule a GBP post detailing monsoon precautions, highlighting terrace & bathroom waterproofing in Handewadi & Kondhwa.",
      category: "Content",
      status: "completed",
      priority: "high",
      dueDate: "2026-06-27",
      completedAt: "2026-06-27T10:15:00Z",
      createdAt: "2026-06-27T08:00:00Z"
    },
    {
      id: "task-4",
      title: "Add Waterproofing Services as a Subcategory",
      description: "Verify that 'Waterproofing' is properly selected under secondary business categories on Google Business Profile to attract direct local search intent.",
      category: "SEO Profile",
      status: "pending",
      priority: "medium",
      dueDate: "2026-07-02",
      createdAt: "2026-06-27T08:00:00Z"
    },
    {
      id: "task-5",
      title: "Reach out to Amit Shinde for Review",
      description: "Send WhatsApp review reminder message to Amit regarding the bathroom crack filling job in Pebble Park.",
      category: "Automation",
      status: "pending",
      priority: "low",
      dueDate: "2026-06-28",
      createdAt: "2026-06-27T08:00:00Z"
    }
  ],
  posts: [
    {
      id: "post-1",
      title: "Beat the Pune Monsoon: Professional Waterproofing Services!",
      content: "🌧️ Pune rains are here! Don't let terrace leaks ruin your beautiful home. Savi Painting & Decor Services offers professional waterproofing, terrace crack filling, and bathroom leakage repair in Hadapsar, Handewadi, Magarpatta, and NIBM. Standard warranty with 5-star service. Call us at +91 9673297955 today for a free inspection!",
      type: "tip",
      status: "published",
      language: "English",
      createdAt: "2026-06-26T08:00:00Z"
    },
    {
      id: "post-2",
      title: "Royal Play designer wall painting for local Pune homes",
      content: "💫 आपल्या घराला द्या एक नवा आणि राजेशाही लुक! सावी पेंटिंग सर्विसेस (Savi Painting & Decor Services) Hadapsar, Pune आपल्यासाठी घेऊन आले आहेत 'Royale Play' आणि Stucco Finishes. तज्ज्ञ कारागिरांकडून उत्कृष्ट काम. आजच संपर्क साधा: +91 9673297955.",
      type: "festival",
      status: "scheduled",
      scheduleDate: "2026-06-29T10:00:00Z",
      language: "Marathi",
      createdAt: "2026-06-27T12:00:00Z"
    }
  ],
  qa: [
    {
      id: "qa-1",
      question: "Which locations in Pune do you provide painting services?",
      answer: "We proudly serve Hadapsar, Handewadi, Magarpatta City, Amanora, Kharadi, Wagholi, Undri, Pisoli, NIBM Road, Kondhwa, Fursungi, and surrounding Pune locations.",
      status: "answered",
      language: "English",
      createdAt: "2026-06-25T10:00:00Z"
    },
    {
      id: "qa-2",
      question: "आपण वॉटरप्रूफिंगवर वॉरंटी देता का? (Do you give warranty on waterproofing?)",
      answer: "होय, आम्ही केलेल्या वॉटरप्रूफिंग कामांवर २ ते ५ वर्षांची वॉरंटी देतो. आम्ही Dr. Fixit आणि इतर दर्जेदार केमिकल्सचा वापर करतो.",
      status: "answered",
      language: "Marathi",
      createdAt: "2026-06-26T14:00:00Z"
    }
  ],
  auditHistory: [
    {
      id: "audit-1",
      date: "2026-06-27",
      scoreSeo: 84,
      scoreCompleteness: 90,
      missingInfo: ["Website missing configured custom domain", "Additional telephone backup line not set"],
      missingPhotos: ["Exterior view of the office", "Team working pictures"],
      missingCategories: ["Drywall contractor", "Property maintenance"],
      recommendations: [
        "Upload at least 5 high-quality pictures of completed projects in Amanora or Magarpatta.",
        "Add a highly optimized FAQ section on Google Business Profile to capture search intent for 'best painters in Hadapsar'.",
        "Maintain review velocity by reminding 100% of finished painting clients.",
        "Ensure your Business Description includes major services like Royal Play textures & Bathroom Waterproofing explicitly."
      ],
      createdAt: "2026-06-27T08:00:00Z"
    }
  ],
  competitors: [
    {
      id: "comp-1",
      name: "Pune Premium Painters",
      address: "Hadapsar Main Road, Pune",
      rating: 4.7,
      reviewCount: 32,
      photos: 18,
      posts: 2,
      categories: ["Painter", "Painting Contractor"],
      businessHours: "9 AM - 8 PM",
      suggestions: [
        "Your rating (4.9) and reviews (45) are already superior.",
        "They have fewer photos. Update more project albums to dominate visually.",
        "They do not post regularly on GBP. Your weekly posting gives you higher search relevance."
      ],
      createdAt: "2026-06-27T08:00:00Z"
    },
    {
      id: "comp-2",
      name: "Hadapsar Waterproofing Pros",
      address: "Handewadi Road, Pune",
      rating: 4.5,
      reviewCount: 15,
      photos: 12,
      posts: 0,
      categories: ["Waterproofing service"],
      businessHours: "8 AM - 8 PM",
      suggestions: [
        "They rank high for waterproofing. Ensure your GBP has secondary categories set for 'Waterproofing service'.",
        "Add localized posts mentioning 'waterproofing in Pebble Park & Handewadi'."
      ],
      createdAt: "2026-06-27T08:00:00Z"
    }
  ],
  notifications: [
    {
      id: "notif-1",
      title: "New Google Review Received",
      message: "Vikram R. left a 4-star review regarding terrace waterproofing.",
      type: "info",
      read: false,
      createdAt: "2026-06-27T16:20:00Z"
    },
    {
      id: "notif-2",
      title: "Weekly AI Audit Generated",
      message: "Your Monday audit score is 84%. Review priority recommendations now.",
      type: "success",
      read: true,
      createdAt: "2026-06-27T08:00:00Z"
    }
  ],
  logs: [
    {
      id: "log-1",
      action: "System Initialization",
      details: "Savi GBP AI application bootstrap with seeded Pune database.",
      createdAt: "2026-06-27T07:00:00Z"
    }
  ],
  settings: defaultSettings,
  profile: defaultProfile
};

// Database utility class
export class LocalDatabase {
  private static load(): DatabaseSchema {
    try {
      if (!fs.existsSync(DB_FILE)) {
        this.save(defaultDatabase);
        return defaultDatabase;
      }
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const data = JSON.parse(raw);
      // Ensure settings and profiles are merged safely
      return {
        ...defaultDatabase,
        ...data,
        settings: { ...defaultSettings, ...(data.settings || {}) },
        profile: { ...defaultProfile, ...(data.profile || {}) }
      };
    } catch (e) {
      console.error("Failed to load local DB, returning default", e);
      return defaultDatabase;
    }
  }

  private static save(data: DatabaseSchema): void {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error("Failed to save local DB", e);
    }
  }

  // Customers
  static getCustomers(): Customer[] {
    return this.load().customers;
  }

  static saveCustomer(cust: Customer): Customer {
    const db = this.load();
    const index = db.customers.findIndex(c => c.id === cust.id);
    if (index >= 0) {
      db.customers[index] = cust;
    } else {
      db.customers.push(cust);
    }
    this.save(db);
    this.logAction(index >= 0 ? "Update Customer" : "Create Customer", `Customer ${cust.name} (${cust.service})`);
    return cust;
  }

  static deleteCustomer(id: string): boolean {
    const db = this.load();
    const initialLen = db.customers.length;
    db.customers = db.customers.filter(c => c.id !== id);
    this.save(db);
    return db.customers.length < initialLen;
  }

  // Reviews
  static getReviews(): Review[] {
    return this.load().reviews;
  }

  static saveReview(rev: Review): Review {
    const db = this.load();
    const index = db.reviews.findIndex(r => r.id === rev.id);
    if (index >= 0) {
      db.reviews[index] = rev;
    } else {
      db.reviews.push(rev);
    }
    this.save(db);
    this.logAction(index >= 0 ? "Update Review Reply" : "Add Review", `Review by ${rev.reviewerName}`);
    return rev;
  }

  // Review Requests
  static getReviewRequests(): ReviewRequest[] {
    return this.load().reviewRequests;
  }

  static saveReviewRequest(req: ReviewRequest): ReviewRequest {
    const db = this.load();
    const index = db.reviewRequests.findIndex(r => r.id === req.id);
    if (index >= 0) {
      db.reviewRequests[index] = req;
    } else {
      db.reviewRequests.push(req);
    }
    this.save(db);
    return req;
  }

  // Tasks
  static getTasks(): Task[] {
    return this.load().tasks;
  }

  static saveTask(task: Task): Task {
    const db = this.load();
    const index = db.tasks.findIndex(t => t.id === task.id);
    if (index >= 0) {
      db.tasks[index] = task;
    } else {
      db.tasks.push(task);
    }
    this.save(db);
    return task;
  }

  // Posts
  static getPosts(): GBPPost[] {
    return this.load().posts;
  }

  static savePost(post: GBPPost): GBPPost {
    const db = this.load();
    const index = db.posts.findIndex(p => p.id === post.id);
    if (index >= 0) {
      db.posts[index] = post;
    } else {
      db.posts.push(post);
    }
    this.save(db);
    this.logAction(index >= 0 ? "Edit GBP Post" : "Create GBP Post", `Title: ${post.title}`);
    return post;
  }

  // Q&A
  static getQA(): QA[] {
    return this.load().qa;
  }

  static saveQA(qa: QA): QA {
    const db = this.load();
    const index = db.qa.findIndex(q => q.id === qa.id);
    if (index >= 0) {
      db.qa[index] = qa;
    } else {
      db.qa.push(qa);
    }
    this.save(db);
    return qa;
  }

  // Audit History
  static getAuditHistory(): AuditHistory[] {
    return this.load().auditHistory;
  }

  static saveAudit(audit: AuditHistory): AuditHistory {
    const db = this.load();
    db.auditHistory.push(audit);
    this.save(db);
    return audit;
  }

  // Competitors
  static getCompetitors(): Competitor[] {
    return this.load().competitors;
  }

  static saveCompetitor(comp: Competitor): Competitor {
    const db = this.load();
    const index = db.competitors.findIndex(c => c.id === comp.id);
    if (index >= 0) {
      db.competitors[index] = comp;
    } else {
      db.competitors.push(comp);
    }
    this.save(db);
    this.logAction(index >= 0 ? "Edit Competitor" : "Add Competitor", `Competitor: ${comp.name}`);
    return comp;
  }

  static deleteCompetitor(id: string): boolean {
    const db = this.load();
    const initialLen = db.competitors.length;
    db.competitors = db.competitors.filter(c => c.id !== id);
    this.save(db);
    return db.competitors.length < initialLen;
  }

  // Notifications
  static getNotifications(): AppNotification[] {
    return this.load().notifications;
  }

  static saveNotification(notif: AppNotification): AppNotification {
    const db = this.load();
    db.notifications.unshift(notif);
    this.save(db);
    return notif;
  }

  static markNotificationsAsRead(): void {
    const db = this.load();
    db.notifications.forEach(n => n.read = true);
    this.save(db);
  }

  // Settings
  static getSettings(): AppSettings {
    return this.load().settings;
  }

  static saveSettings(settings: AppSettings): AppSettings {
    const db = this.load();
    db.settings = settings;
    this.save(db);
    return settings;
  }

  // Profile info
  static getProfile(): GBPBusinessProfile {
    return this.load().profile;
  }

  static saveProfile(profile: GBPBusinessProfile): GBPBusinessProfile {
    const db = this.load();
    db.profile = profile;
    this.save(db);
    this.logAction("Update Business Profile", "Google Business Profile metadata updated locally.");
    return profile;
  }

  // Logs
  static getLogs(): Log[] {
    return this.load().logs;
  }

  static logAction(action: string, details: string): void {
    const db = this.load();
    const log: Log = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      action,
      details,
      createdAt: new Date().toISOString()
    };
    db.logs.unshift(log);
    // limit to 100 logs
    if (db.logs.length > 100) {
      db.logs = db.logs.slice(0, 100);
    }
    this.save(db);
  }
}
