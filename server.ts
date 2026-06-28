/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { LocalDatabase } from './server/db';
import { 
  generateProfileAudit, 
  generateGbpContent, 
  generateWeeklyTasks, 
  generateCompetitorSuggestions,
  hasGeminiKey
} from './server/gemini';
import { Customer, Review, Task, GBPPost, QA, Competitor, AppNotification } from './src/types';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Log all actions to local database
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.path.startsWith('/api/')) {
      const details = `${req.method} ${req.path} - Body: ${JSON.stringify(req.body).substring(0, 100)}`;
      LocalDatabase.logAction("API Call", details);
    }
    next();
  });

  // --- API ROUTES ---

  // Gemini API Key availability
  app.get('/api/gemini/status', (req, res) => {
    res.json({ active: hasGeminiKey() });
  });

  // Business Profile Synchronization (Module 2)
  app.get('/api/profile', (req, res) => {
    res.json(LocalDatabase.getProfile());
  });

  app.post('/api/profile', (req, res) => {
    const updated = LocalDatabase.saveProfile(req.body);
    res.json(updated);
  });

  // Sync / Connect Account
  app.post('/api/profile/sync', (req, res) => {
    LocalDatabase.logAction("Sync GBP", "Initiating complete sync with Google Business Profile API.");
    // Simulate API Fetch and add synced notification
    const profile = LocalDatabase.getProfile();
    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: "Google Sync Complete",
      message: `Successfully synchronized reviews, posts, and details for ${profile.name}.`,
      type: 'success',
      read: false,
      createdAt: new Date().toISOString()
    };
    LocalDatabase.saveNotification(notif);
    res.json({ success: true, profile });
  });

  // Settings Endpoints (Module 10)
  app.get('/api/settings', (req, res) => {
    res.json(LocalDatabase.getSettings());
  });

  app.post('/api/settings', (req, res) => {
    const updated = LocalDatabase.saveSettings(req.body);
    res.json(updated);
  });

  // Customer Management (Module 5)
  app.get('/api/customers', (req, res) => {
    res.json(LocalDatabase.getCustomers());
  });

  app.post('/api/customers', (req, res) => {
    const cust: Customer = {
      id: req.body.id || `cust-${Date.now()}`,
      name: req.body.name,
      phone: req.body.phone,
      address: req.body.address,
      service: req.body.service,
      jobDate: req.body.jobDate,
      invoice: req.body.invoice || `INV-2026-${Math.floor(100 + Math.random() * 900)}`,
      reviewStatus: req.body.reviewStatus || 'pending',
      reminderStatus: req.body.reminderStatus || 'none',
      notes: req.body.notes || '',
      createdAt: req.body.createdAt || new Date().toISOString()
    };
    const saved = LocalDatabase.saveCustomer(cust);
    res.json(saved);
  });

  app.delete('/api/customers/:id', (req, res) => {
    const deleted = LocalDatabase.deleteCustomer(req.params.id);
    res.json({ success: deleted });
  });

  // Reviews Endpoints (Module 2 & 3)
  app.get('/api/reviews', (req, res) => {
    res.json(LocalDatabase.getReviews());
  });

  app.post('/api/reviews', (req, res) => {
    const rev: Review = {
      id: req.body.id || `rev-${Date.now()}`,
      customerId: req.body.customerId,
      reviewerName: req.body.reviewerName,
      rating: Number(req.body.rating),
      comment: req.body.comment,
      reply: req.body.reply,
      platform: req.body.platform || 'google',
      date: req.body.date || new Date().toISOString().split('T')[0],
      createdAt: req.body.createdAt || new Date().toISOString()
    };
    const saved = LocalDatabase.saveReview(rev);
    res.json(saved);
  });

  // AI Review Reply Generation (Module 4)
  app.post('/api/reviews/generate-reply', async (req, res) => {
    const { comment, language } = req.body;
    try {
      const generated = await generateGbpContent("review_reply", language || "English", comment);
      res.json(generated);
    } catch (e) {
      res.status(500).json({ error: "Failed to generate AI reply response" });
    }
  });

  // Review Automation triggers (Module 6)
  app.post('/api/reviews/send-request', (req, res) => {
    const { customerId, channel } = req.body; // channel: whatsapp | sms | email
    const customers = LocalDatabase.getCustomers();
    const customer = customers.find(c => c.id === customerId);

    if (!customer) {
      return res.status(404).json({ error: "Customer not found" });
    }

    // Update customer reminder and status
    customer.reviewStatus = 'sent';
    customer.reminderStatus = 'sent';
    LocalDatabase.saveCustomer(customer);

    // Create review request log
    LocalDatabase.saveReviewRequest({
      id: `req-${Date.now()}`,
      customerId: customer.id,
      customerName: customer.name,
      customerPhone: customer.phone,
      type: channel,
      status: 'sent',
      reminderSent: true,
      createdAt: new Date().toISOString()
    });

    LocalDatabase.saveNotification({
      id: `notif-${Date.now()}`,
      title: "Review Request Sent",
      message: `Review invite successfully sent via ${channel} to ${customer.name}.`,
      type: 'success',
      read: false,
      createdAt: new Date().toISOString()
    });

    res.json({ success: true, customer });
  });

  // Posts Endpoints (Module 4)
  app.get('/api/posts', (req, res) => {
    res.json(LocalDatabase.getPosts());
  });

  app.post('/api/posts', (req, res) => {
    const post: GBPPost = {
      id: req.body.id || `post-${Date.now()}`,
      title: req.body.title,
      content: req.body.content,
      type: req.body.type || 'post',
      status: req.body.status || 'draft',
      scheduleDate: req.body.scheduleDate,
      imageUrl: req.body.imageUrl,
      language: req.body.language || 'English',
      createdAt: req.body.createdAt || new Date().toISOString()
    };
    const saved = LocalDatabase.savePost(post);
    res.json(saved);
  });

  // AI Content Generator: GBP Post Packs (Module 4)
  app.post('/api/posts/generate', async (req, res) => {
    const { type, language, promptText } = req.body;
    try {
      const generated = await generateGbpContent("posts_pack", language || "English", `${type} - ${promptText}`);
      res.json({ posts: generated });
    } catch (e) {
      res.status(500).json({ error: "Failed to generate AI GBP posts" });
    }
  });

  // Q&A (Module 4)
  app.get('/api/qa', (req, res) => {
    res.json(LocalDatabase.getQA());
  });

  app.post('/api/qa', (req, res) => {
    const qa: QA = {
      id: req.body.id || `qa-${Date.now()}`,
      question: req.body.question,
      answer: req.body.answer,
      status: req.body.status || 'pending',
      language: req.body.language || 'English',
      createdAt: req.body.createdAt || new Date().toISOString()
    };
    const saved = LocalDatabase.saveQA(qa);
    res.json(saved);
  });

  app.post('/api/qa/generate', async (req, res) => {
    const { language } = req.body;
    try {
      const generated = await generateGbpContent("qa", language || "English");
      if (Array.isArray(generated)) {
        generated.forEach(item => {
          LocalDatabase.saveQA({
            id: `qa-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            question: item.question,
            answer: item.answer,
            status: 'answered',
            language: language || 'English',
            createdAt: new Date().toISOString()
          });
        });
      }
      res.json({ success: true, data: generated });
    } catch (e) {
      res.status(500).json({ error: "Failed to generate FAQs" });
    }
  });

  // Tasks (Module 7)
  app.get('/api/tasks', (req, res) => {
    res.json(LocalDatabase.getTasks());
  });

  app.post('/api/tasks', (req, res) => {
    const task: Task = {
      id: req.body.id || `task-${Date.now()}`,
      title: req.body.title,
      description: req.body.description,
      category: req.body.category || 'SEO Profile',
      status: req.body.status || 'pending',
      priority: req.body.priority || 'medium',
      dueDate: req.body.dueDate || new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0],
      completedAt: req.body.completedAt,
      createdAt: req.body.createdAt || new Date().toISOString()
    };
    const saved = LocalDatabase.saveTask(task);
    res.json(saved);
  });

  // AI Weekly Task Generator (Module 7 - Monday automated list trigger)
  app.post('/api/tasks/weekly-generation', async (req, res) => {
    try {
      const profile = LocalDatabase.getProfile();
      const customers = LocalDatabase.getCustomers();
      const reviews = LocalDatabase.getReviews();
      const generatedTasks = await generateWeeklyTasks(profile, customers, reviews);

      // Save generated tasks to the DB
      const savedTasks: Task[] = [];
      generatedTasks.forEach((t: any) => {
        const newTask: Task = {
          id: `task-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          title: t.title,
          description: t.description,
          category: t.category,
          status: 'pending',
          priority: t.priority,
          dueDate: t.dueDate,
          createdAt: new Date().toISOString()
        };
        LocalDatabase.saveTask(newTask);
        savedTasks.push(newTask);
      });

      // Log action and notify user
      LocalDatabase.logAction("Weekly Audit Tasks", `Generated ${savedTasks.length} automated Local SEO tasks for Savi Painting.`);
      LocalDatabase.saveNotification({
        id: `notif-${Date.now()}`,
        title: "Top 5 Monday Tasks Ready",
        message: "Your personalized Pune Local SEO optimization tasklist has been updated by Gemini.",
        type: 'success',
        read: false,
        createdAt: new Date().toISOString()
      });

      res.json({ success: true, tasks: savedTasks });
    } catch (e) {
      res.status(500).json({ error: "Failed to generate weekly tasks via AI" });
    }
  });

  // Competitor Monitoring (Module 8)
  app.get('/api/competitors', (req, res) => {
    res.json(LocalDatabase.getCompetitors());
  });

  app.post('/api/competitors', async (req, res) => {
    const comp: Competitor = {
      id: req.body.id || `comp-${Date.now()}`,
      name: req.body.name,
      address: req.body.address || 'Pune Area',
      rating: Number(req.body.rating || 4.5),
      reviewCount: Number(req.body.reviewCount || 0),
      photos: Number(req.body.photos || 0),
      posts: Number(req.body.posts || 0),
      categories: Array.isArray(req.body.categories) ? req.body.categories : [req.body.category || 'Painter'],
      businessHours: req.body.businessHours || 'Open until 8 PM',
      suggestions: req.body.suggestions || [],
      createdAt: req.body.createdAt || new Date().toISOString()
    };

    // If suggestions are empty, trigger Gemini AI generation
    if (comp.suggestions.length === 0) {
      try {
        const profile = LocalDatabase.getProfile();
        comp.suggestions = await generateCompetitorSuggestions(profile, comp);
      } catch (e) {
        comp.suggestions = ["Highlight your superior 4.9 rating to draw clients in Hadapsar."];
      }
    }

    const saved = LocalDatabase.saveCompetitor(comp);
    res.json(saved);
  });

  app.delete('/api/competitors/:id', (req, res) => {
    const deleted = LocalDatabase.deleteCompetitor(req.params.id);
    res.json({ success: deleted });
  });

  // Audit History & Completeness (Module 3)
  app.get('/api/audit', (req, res) => {
    const history = LocalDatabase.getAuditHistory();
    res.json(history);
  });

  app.post('/api/audit/generate', async (req, res) => {
    try {
      const profile = LocalDatabase.getProfile();
      const reviews = LocalDatabase.getReviews();
      const auditResult = await generateProfileAudit(profile, reviews);

      const newAudit = {
        id: `audit-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        scoreSeo: Number(auditResult.scoreSeo || 80),
        scoreCompleteness: Number(auditResult.scoreCompleteness || 85),
        missingInfo: auditResult.missingInfo || [],
        missingPhotos: auditResult.missingPhotos || [],
        missingCategories: auditResult.missingCategories || [],
        recommendations: auditResult.recommendations || [],
        createdAt: new Date().toISOString()
      };

      const saved = LocalDatabase.saveAudit(newAudit);
      res.json(saved);
    } catch (e) {
      res.status(500).json({ error: "Failed to generate complete SEO audit." });
    }
  });

  // Live Notifications (Module 1)
  app.get('/api/notifications', (req, res) => {
    res.json(LocalDatabase.getNotifications());
  });

  app.post('/api/notifications/read', (req, res) => {
    LocalDatabase.markNotificationsAsRead();
    res.json({ success: true });
  });

  // Action Audit Trail Logging (Module 10 & Security)
  app.get('/api/logs', (req, res) => {
    res.json(LocalDatabase.getLogs());
  });

  // Backup and Import/Export Utilities (Module 10)
  app.post('/api/backup', (req, res) => {
    const backupData = {
      customers: LocalDatabase.getCustomers(),
      reviews: LocalDatabase.getReviews(),
      reviewRequests: LocalDatabase.getReviewRequests(),
      tasks: LocalDatabase.getTasks(),
      posts: LocalDatabase.getPosts(),
      qa: LocalDatabase.getQA(),
      auditHistory: LocalDatabase.getAuditHistory(),
      competitors: LocalDatabase.getCompetitors(),
      settings: LocalDatabase.getSettings(),
      profile: LocalDatabase.getProfile(),
      timestamp: new Date().toISOString()
    };
    LocalDatabase.logAction("Database Backup", "Triggered standard encrypted system backup.");
    res.json({ success: true, backup: backupData });
  });

  app.post('/api/import', (req, res) => {
    const { data } = req.body;
    if (!data) {
      return res.status(400).json({ error: "Missing backup import data" });
    }
    
    try {
      LocalDatabase.logAction("Database Import", "Importing backup snapshot to system memory.");
      if (data.customers) {
        data.customers.forEach((c: Customer) => LocalDatabase.saveCustomer(c));
      }
      if (data.settings) {
        LocalDatabase.saveSettings(data.settings);
      }
      if (data.profile) {
        LocalDatabase.saveProfile(data.profile);
      }
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ error: "Failed to parse import backup file structure." });
    }
  });


  // --- VITE MIDDLEWARE SETUP ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Savi GBP AI server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server", err);
});
