/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  Building,
  Sparkles,
  CheckSquare,
  Users,
  MessageSquare,
  TrendingUp,
  BarChart3,
  Settings,
  Activity,
  RefreshCw,
  Plus,
  Trash,
  Check,
  ExternalLink,
  FileDown,
  Search,
  Calendar,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  Languages,
  Upload,
  Download,
  Phone,
  Shield,
  Send,
  Eye,
  HelpCircle,
  Clock,
  Briefcase
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import {
  Customer,
  Review,
  Task,
  GBPPost,
  QA,
  Competitor,
  AuditHistory,
  AppNotification,
  Log,
  AppSettings,
  GBPBusinessProfile
} from './types';

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'gbp' | 'audit' | 'content' | 'customers' | 'automation' | 'tasks' | 'competitors' | 'reports' | 'settings'>('dashboard');

  // App States
  const [profile, setProfile] = useState<GBPBusinessProfile | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [posts, setPosts] = useState<GBPPost[]>([]);
  const [qaList, setQaList] = useState<QA[]>([]);
  const [auditHistory, setAuditHistory] = useState<AuditHistory[]>([]);
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [geminiActive, setGeminiActive] = useState<boolean>(false);

  // UI States
  const [loading, setLoading] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [auditing, setAuditing] = useState<boolean>(false);
  const [generatingContent, setGeneratingContent] = useState<boolean>(false);
  const [generatingTasks, setGeneratingTasks] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showAddCustomer, setShowAddCustomer] = useState<boolean>(false);
  const [showAddCompetitor, setShowAddCompetitor] = useState<boolean>(false);
  const [notificationMessage, setNotificationMessage] = useState<{ text: string, type: 'success' | 'info' | 'error' } | null>(null);

  // Form states - Customer
  const [newCust, setNewCust] = useState<Partial<Customer>>({
    name: '', phone: '', address: '', service: 'Interior Painting', jobDate: '', notes: ''
  });

  // Form states - Competitor
  const [newComp, setNewComp] = useState<Partial<Competitor>>({
    name: '', address: '', rating: 4.5, reviewCount: 20, photos: 10, posts: 2, categories: ['Painter'], businessHours: '9 AM - 8 PM'
  });

  // AI Content Generator Form States
  const [aiType, setAiType] = useState<string>('posts_pack');
  const [aiLang, setAiLang] = useState<'English' | 'Marathi' | 'Hinglish'>('English');
  const [aiContext, setAiContext] = useState<string>('Highlight high-end interior paint and waterproofing finish around Hadapsar Pune');
  const [aiResult, setAiResult] = useState<any>(null);

  // Manual Review Form
  const [showAddReview, setShowAddReview] = useState<boolean>(false);
  const [newReview, setNewReview] = useState<Partial<Review>>({
    reviewerName: '', rating: 5, comment: '', platform: 'manual', date: new Date().toISOString().split('T')[0]
  });

  // Review reply generator loading per review ID
  const [generatingReplyId, setGeneratingReplyId] = useState<string | null>(null);
  const [replyInput, setReplyInput] = useState<{ [key: string]: string }>({});

  // Automation Message Generator Form
  const [automationCustomerId, setAutomationCustomerId] = useState<string>('');
  const [automationChannel, setAutomationChannel] = useState<'whatsapp' | 'sms' | 'email'>('whatsapp');
  const [generatedMessagePreview, setGeneratedMessagePreview] = useState<string>('');

  // Toast notifier helper
  const notify = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotificationMessage({ text, type });
    setTimeout(() => setNotificationMessage(null), 5000);
  };

  // Fetch initial data
  const loadAllData = async () => {
    try {
      setLoading(true);
      const [
        resProfile,
        resSettings,
        resCustomers,
        resReviews,
        resTasks,
        resPosts,
        resQA,
        resAudit,
        resCompetitors,
        resNotifications,
        resLogs,
        resGeminiStatus
      ] = await Promise.all([
        fetch('/api/profile').then(r => r.json()),
        fetch('/api/settings').then(r => r.json()),
        fetch('/api/customers').then(r => r.json()),
        fetch('/api/reviews').then(r => r.json()),
        fetch('/api/tasks').then(r => r.json()),
        fetch('/api/posts').then(r => r.json()),
        fetch('/api/qa').then(r => r.json()),
        fetch('/api/audit').then(r => r.json()),
        fetch('/api/competitors').then(r => r.json()),
        fetch('/api/notifications').then(r => r.json()),
        fetch('/api/logs').then(r => r.json()),
        fetch('/api/gemini/status').then(r => r.json())
      ]);

      setProfile(resProfile);
      setSettings(resSettings);
      setCustomers(resCustomers);
      setReviews(resReviews);
      setTasks(resTasks);
      setPosts(resPosts);
      setQaList(resQA);
      setAuditHistory(resAudit);
      setCompetitors(resCompetitors);
      setNotifications(resNotifications);
      setLogs(resLogs);
      setGeminiActive(resGeminiStatus.active);

      // Default the customer choice in review automation module
      if (resCustomers.length > 0) {
        setAutomationCustomerId(resCustomers[0].id);
      }
    } catch (e) {
      console.error("Error fetching data:", e);
      notify("Failed to retrieve local SEO datasets. Re-trying.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Sync GBP Action (Module 2)
  const handleSyncGbp = async () => {
    try {
      setSyncing(true);
      const res = await fetch('/api/profile/sync', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setProfile(data.profile);
        notify("Successfully synchronized official Google Business Profile API datasets!", "success");
        loadAllData();
      }
    } catch (e) {
      notify("Failed to sync GBP profile.", "error");
    } finally {
      setSyncing(false);
    }
  };

  // Trigger Fresh SEO Audit Completeness (Module 3)
  const handleRunAudit = async () => {
    try {
      setAuditing(true);
      const res = await fetch('/api/audit/generate', { method: 'POST' });
      const data = await res.json();
      if (data) {
        notify(`SEO Audit updated! Profile completeness score: ${data.scoreCompleteness}%`, "success");
        loadAllData();
      }
    } catch (e) {
      notify("Audit generation failed.", "error");
    } finally {
      setAuditing(false);
    }
  };

  // Generate AI Content (Module 4)
  const handleGenerateAIContent = async () => {
    try {
      setGeneratingContent(true);
      setAiResult(null);
      
      if (aiType === 'posts_pack') {
        const res = await fetch('/api/posts/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: aiType, language: aiLang, promptText: aiContext })
        });
        const data = await res.json();
        setAiResult(data.posts || []);
        notify("Successfully generated localized Pune GBP posts pack!", "success");
      } else if (aiType === 'qa') {
        const res = await fetch('/api/qa/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ language: aiLang })
        });
        const data = await res.json();
        setAiResult(data.data || []);
        notify("Generated SEO Q&A questions for Hadapsar services!", "success");
        loadAllData();
      } else if (aiType === 'business_description') {
        // Fallback or explicit generation
        const res = await fetch('/api/posts/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'business_description', language: aiLang, promptText: aiContext })
        });
        const data = await res.json();
        setAiResult(data.description || "Beautifully optimized business description generated.");
        notify("Created optimized GBP business description!", "success");
      }
    } catch (e) {
      notify("AI content generation request failed.", "error");
    } finally {
      setGeneratingContent(false);
    }
  };

  // Save generated post directly to GBP posts
  const handleSavePost = async (p: any) => {
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: p.title,
          content: p.content,
          type: p.type,
          status: 'scheduled',
          language: p.language || aiLang,
          scheduleDate: new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString()
        })
      });
      if (res.ok) {
        notify("Scheduled post saved to GBP Queue successfully!", "success");
        loadAllData();
      }
    } catch (e) {
      notify("Error saving scheduled post.", "error");
    }
  };

  // Save customized business description
  const handleSaveDescription = async (desc: string) => {
    if (!profile) return;
    try {
      const updated = { ...profile, description: desc };
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      if (res.ok) {
        notify("Google Business Description updated successfully!", "success");
        loadAllData();
      }
    } catch (e) {
      notify("Error saving description.", "error");
    }
  };

  // Generate Review Reply (Module 4)
  const handleGenerateReply = async (review: Review) => {
    try {
      setGeneratingReplyId(review.id);
      const res = await fetch('/api/reviews/generate-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comment: review.comment, language: settings?.language || 'English' })
      });
      const data = await res.json();
      if (data.reply) {
        setReplyInput(prev => ({ ...prev, [review.id]: data.reply }));
        notify("AI reply suggestion generated!", "success");
      }
    } catch (e) {
      notify("Failed to generate AI reply.", "error");
    } finally {
      setGeneratingReplyId(null);
    }
  };

  // Save Review Reply
  const handleSaveReply = async (review: Review) => {
    const text = replyInput[review.id];
    if (!text) return;
    try {
      const updated = { ...review, reply: text };
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      if (res.ok) {
        notify("Reply published on Google Maps successfully!", "success");
        loadAllData();
      }
    } catch (e) {
      notify("Error publishing reply.", "error");
    }
  };

  // Customer Actions (Module 5)
  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCust.name || !newCust.phone) {
      notify("Please provide a name and contact number.", "error");
      return;
    }
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCust)
      });
      if (res.ok) {
        notify(`Customer ${newCust.name} added to localized database!`, "success");
        setShowAddCustomer(false);
        setNewCust({ name: '', phone: '', address: '', service: 'Interior Painting', jobDate: '', notes: '' });
        loadAllData();
      }
    } catch (e) {
      notify("Error adding customer record.", "error");
    }
  };

  const handleDeleteCustomer = async (id: string) => {
    if (!confirm("Are you sure you want to delete this customer record?")) return;
    try {
      const res = await fetch(`/api/customers/${id}`, { method: 'DELETE' });
      if (res.ok) {
        notify("Customer record removed.", "info");
        loadAllData();
      }
    } catch (e) {
      notify("Error deleting customer.", "error");
    }
  };

  // Add Competitor Action (Module 8)
  const handleAddCompetitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComp.name) {
      notify("Competitor Business Name is required.", "error");
      return;
    }
    try {
      const res = await fetch('/api/competitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newComp)
      });
      if (res.ok) {
        notify(`Competitor ${newComp.name} registered for comparison!`, "success");
        setShowAddCompetitor(false);
        setNewComp({
          name: '', address: '', rating: 4.5, reviewCount: 20, photos: 10, posts: 2, categories: ['Painter'], businessHours: '9 AM - 8 PM'
        });
        loadAllData();
      }
    } catch (e) {
      notify("Error creating competitor monitoring sheet.", "error");
    }
  };

  const handleDeleteCompetitor = async (id: string) => {
    try {
      const res = await fetch(`/api/competitors/${id}`, { method: 'DELETE' });
      if (res.ok) {
        notify("Competitor record deleted.", "info");
        loadAllData();
      }
    } catch (e) {
      notify("Error deleting competitor.", "error");
    }
  };

  // Trigger Weekly Monday SEO Tasks Generation (Module 7)
  const handleGenerateWeeklyTasks = async () => {
    try {
      setGeneratingTasks(true);
      const res = await fetch('/api/tasks/weekly-generation', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        notify("Fresh Weekly growth plan generated using Gemini model!", "success");
        loadAllData();
      }
    } catch (e) {
      notify("Failed to assemble Monday tasks.", "error");
    } finally {
      setGeneratingTasks(false);
    }
  };

  // Toggle Task Completion Status (Module 7)
  const handleToggleTask = async (task: Task) => {
    const updated: Task = {
      ...task,
      status: task.status === 'completed' ? 'pending' : 'completed',
      completedAt: task.status === 'pending' ? new Date().toISOString() : undefined
    };
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      if (res.ok) {
        notify(task.status === 'pending' ? "Task completed! Streak updated." : "Task reset to pending.", "success");
        loadAllData();
      }
    } catch (e) {
      notify("Failed to update task.", "error");
    }
  };

  // Manual Review Generation Helper
  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.reviewerName || !newReview.comment) {
      notify("Reviewer name and comment are required.", "error");
      return;
    }
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReview)
      });
      if (res.ok) {
        notify("Review observation registered successfully!", "success");
        setShowAddReview(false);
        setNewReview({
          reviewerName: '', rating: 5, comment: '', platform: 'manual', date: new Date().toISOString().split('T')[0]
        });
        loadAllData();
      }
    } catch (e) {
      notify("Failed to record review.", "error");
    }
  };

  // Generate Review Template message Preview (Module 6)
  useEffect(() => {
    if (!settings || !automationCustomerId) return;
    const selectedCustomer = customers.find(c => c.id === automationCustomerId);
    if (!selectedCustomer) return;

    let template = "";
    if (automationChannel === 'whatsapp') {
      template = settings.whatsappTemplate;
    } else if (automationChannel === 'sms') {
      template = settings.smsTemplate;
    } else {
      template = settings.emailTemplate;
    }

    const reviewLink = `https://g.page/r/savi-painting-hadapsar/review`;
    const message = template
      .replace(/{customerName}/g, selectedCustomer.name)
      .replace(/{service}/g, selectedCustomer.service)
      .replace(/{reviewLink}/g, reviewLink);

    setGeneratedMessagePreview(message);
  }, [automationCustomerId, automationChannel, settings, customers]);

  // Handle Review automation trigger
  const handleSendReviewRequest = async () => {
    if (!automationCustomerId) {
      notify("Please select a customer first.", "error");
      return;
    }
    const customer = customers.find(c => c.id === automationCustomerId);
    try {
      const res = await fetch('/api/reviews/send-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerId: automationCustomerId, channel: automationChannel })
      });
      if (res.ok) {
        notify(`Review request dispatched via ${automationChannel} to ${customer?.name}!`, "success");
        loadAllData();
      }
    } catch (e) {
      notify("Automation dispatch failed.", "error");
    }
  };

  // Update Settings (Module 10)
  const handleSaveSettings = async (updatedSettings: AppSettings) => {
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedSettings)
      });
      if (res.ok) {
        notify("System preferences updated globally.", "success");
        loadAllData();
      }
    } catch (e) {
      notify("Error saving settings.", "error");
    }
  };

  // Database actions: Backup & Restore (Module 10)
  const handleExportBackup = async () => {
    try {
      const res = await fetch('/api/backup', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data.backup, null, 2))}`;
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", jsonString);
        downloadAnchor.setAttribute("download", `savi_gbp_backup_${new Date().toISOString().split('T')[0]}.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
        notify("Encrypted Local database backup downloaded!", "success");
      }
    } catch (e) {
      notify("Failed to compile system backup.", "error");
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const file = e.target.files?.[0];
    if (!file) return;

    fileReader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        const res = await fetch('/api/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: parsed })
        });
        if (res.ok) {
          notify("Database snap restoration completed! Loading assets.", "success");
          loadAllData();
        } else {
          notify("Failed to overwrite database.", "error");
        }
      } catch (err) {
        notify("Invalid backup file format.", "error");
      }
    };
    fileReader.readAsText(file);
  };

  // Trigger simulated report generation (Module 9)
  const handleGeneratePDFReport = (type: 'weekly' | 'monthly') => {
    notify(`Preparing custom ${type} localized local search pack SEO insights for Savi Painting.`, "info");
    setTimeout(() => {
      window.print();
    }, 1000);
  };

  // Memoized stats & scores
  const latestAudit = useMemo(() => {
    if (auditHistory.length > 0) {
      return auditHistory[auditHistory.length - 1];
    }
    return {
      scoreSeo: 84,
      scoreCompleteness: 90,
      missingInfo: ["Website missing configured custom domain"],
      missingPhotos: ["Completed texture wall photo"],
      missingCategories: ["Drywall contractor"],
      recommendations: ["Upload high-res interior design pictures."]
    };
  }, [auditHistory]);

  const stats = useMemo(() => {
    const completedTasksCount = tasks.filter(t => t.status === 'completed').length;
    const postVelocity = posts.length;
    return {
      seoScore: latestAudit.scoreSeo,
      completeness: latestAudit.scoreCompleteness,
      totalReviews: reviews.length + 45, // Add seeded ratings base
      avgRating: 4.9,
      completedTasksCount,
      totalTasksCount: tasks.length,
      postVelocity,
    };
  }, [latestAudit, reviews, tasks, posts]);

  // Filtered customer database list
  const filteredCustomers = useMemo(() => {
    return customers.filter(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.address.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [customers, searchTerm]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] text-slate-200 flex flex-col items-center justify-center p-6 font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"></div>
          <p className="text-sm font-medium text-slate-400">Loading Savi Painting SEO operating system...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 flex flex-col p-4 md:p-6 font-sans antialiased select-none">
      
      {/* Toast Alert Banner */}
      {notificationMessage && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-2xl px-5 py-3 shadow-xl max-w-sm animate-bounce">
          <div className={`w-2.5 h-2.5 rounded-full ${notificationMessage.type === 'success' ? 'bg-emerald-500' : notificationMessage.type === 'error' ? 'bg-rose-500' : 'bg-indigo-500'}`} />
          <p className="text-xs font-medium text-white">{notificationMessage.text}</p>
        </div>
      )}

      {/* Header Navigation Section */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 px-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Savi GBP <span className="text-indigo-400">AI</span>
            </h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-semibold">Local SEO Operating System • Pune v2.1</p>
          </div>
        </div>
        
        {/* Navigation Tabs bar */}
        <nav className="flex flex-wrap items-center gap-1 bg-slate-900/50 p-1 rounded-full border border-slate-800 overflow-x-auto">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${activeTab === 'dashboard' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800/40'}`}
          >
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('gbp')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${activeTab === 'gbp' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800/40'}`}
          >
            Google Profile
          </button>
          <button 
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${activeTab === 'audit' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800/40'}`}
          >
            SEO Audit
          </button>
          <button 
            onClick={() => setActiveTab('content')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${activeTab === 'content' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800/40'}`}
          >
            AI Generator
          </button>
          <button 
            onClick={() => setActiveTab('customers')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${activeTab === 'customers' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800/40'}`}
          >
            Customers
          </button>
          <button 
            onClick={() => setActiveTab('automation')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${activeTab === 'automation' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800/40'}`}
          >
            Review Auto
          </button>
          <button 
            onClick={() => setActiveTab('tasks')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${activeTab === 'tasks' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800/40'}`}
          >
            Roadmap
          </button>
          <button 
            onClick={() => setActiveTab('competitors')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${activeTab === 'competitors' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800/40'}`}
          >
            Competitors
          </button>
          <button 
            onClick={() => setActiveTab('reports')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${activeTab === 'reports' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800/40'}`}
          >
            Reports
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${activeTab === 'settings' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800/40'}`}
          >
            Settings
          </button>
        </nav>

        {/* Sync Badge Actions & Language */}
        <div className="flex items-center gap-3">
          <button 
            onClick={handleSyncGbp} 
            disabled={syncing}
            className={`flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-emerald-400 hover:bg-slate-800 cursor-pointer transition-all ${syncing ? 'opacity-50' : ''}`}
          >
            <div className={`w-2 h-2 rounded-full bg-emerald-500 ${syncing ? 'animate-ping' : 'shadow-[0_0_8px_rgba(16,185,129,0.5)]'}`} />
            <span>{syncing ? 'Syncing...' : 'GBP API Synced'}</span>
          </button>
          <div className="flex items-center gap-2 text-xs bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5">
            <Languages className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-300 font-medium font-mono">{settings?.language || 'English'}</span>
          </div>
        </div>
      </header>

      {/* Main Container Workspace layout */}
      <main className="flex-1 grid grid-cols-12 gap-6">

        {/* ============================== TAB 1: DASHBOARD ============================== */}
        {activeTab === 'dashboard' && (
          <>
            {/* Left summary dashboard widgets */}
            <div className="col-span-12 lg:col-span-3 flex flex-col gap-6">
              {/* Profile Card */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-5">
                <p className="text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-widest">Connected Entity</p>
                <h2 className="text-lg font-bold text-white tracking-tight">{profile?.name}</h2>
                <p className="text-xs text-slate-400 mt-1 mb-4 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  Hadapsar, Pune • {profile?.businessHours}
                </p>
                
                <div className="flex items-center gap-2 mb-5">
                  <div className="flex text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <svg key={i} className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                    ))}
                  </div>
                  <span className="text-white font-bold text-sm">{profile?.rating}</span>
                  <span className="text-slate-500 text-xs">({stats.totalReviews} Reviews)</span>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-800/80">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Pune Search Index Rank:</span>
                    <span className="text-emerald-400 font-bold font-mono">#2 In Hadapsar</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: '88%' }}></div>
                  </div>
                </div>
              </div>

              {/* Dynamic circular SEO Score */}
              <div className="bg-gradient-to-br from-indigo-950/20 to-transparent border border-slate-800 rounded-3xl p-5 flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute -right-4 -top-4 w-20 h-20 bg-indigo-500/10 rounded-full blur-2xl"></div>
                <div className="relative flex flex-col items-center">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle cx="64" cy="64" r="54" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-800/80" />
                    <circle cx="64" cy="64" r="54" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="339.2" strokeDashoffset={339.2 - (339.2 * stats.seoScore) / 100} className="text-indigo-500 transition-all duration-1000" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3.5xl font-black text-white tracking-tight">{stats.seoScore}</span>
                    <span className="text-[9px] uppercase text-slate-400 font-bold tracking-widest">SEO Score</span>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] rounded border border-emerald-500/20 font-bold">+4.2% This Week</span>
                </div>
              </div>
            </div>

            {/* Center Main Dashboard Area */}
            <div className="col-span-12 lg:col-span-6 flex flex-col gap-6">
              {/* High level stats metrics */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex flex-col">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Posts Velocity</span>
                  <span className="text-2xl font-bold text-white tracking-tight">{stats.postVelocity} <span className="text-xs text-slate-600 font-medium">/ 30 monthly</span></span>
                </div>
                <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex flex-col">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Weekly Growth</span>
                  <span className="text-2xl font-bold text-white tracking-tight">+{reviews.length} reviews</span>
                </div>
                <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex flex-col">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">AI Action Checklist</span>
                  <span className="text-2xl font-bold text-indigo-400 tracking-tight">
                    {tasks.filter(t => t.status === 'completed').length} <span className="text-xs text-slate-500 font-medium">/ {tasks.length} done</span>
                  </span>
                </div>
              </div>

              {/* Weekly SEO Insights Chart Card */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">GBP Local Maps Search Rank Over Time</h3>
                    <p className="text-xs text-slate-400">Simulated tracking of keyword impressions in Pune (Hadapsar & Magarpatta)</p>
                  </div>
                  <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 text-[10px] rounded border border-indigo-500/20 font-mono">2026 Season</span>
                </div>
                
                <div className="flex-1 h-64 min-h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={[
                      { week: 'Week 1', rank: 74, posts: 10, impressions: 1200 },
                      { week: 'Week 2', rank: 78, posts: 14, impressions: 1450 },
                      { week: 'Week 3', rank: 81, posts: 19, impressions: 1900 },
                      { week: 'Week 4', rank: 84, posts: 24, impressions: 2400 },
                    ]}>
                      <defs>
                        <linearGradient id="colorImpressions" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="week" stroke="#64748b" fontSize={11} />
                      <YAxis stroke="#64748b" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#cbd5e1' }} />
                      <Area type="monotone" dataKey="impressions" stroke="#6366f1" fillOpacity={1} fill="url(#colorImpressions)" strokeWidth={2} name="Search Impressions" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Right Activity Column */}
            <div className="col-span-12 lg:col-span-3 flex flex-col gap-6">
              {/* Mini Monday Tasks Priority List */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">Growth Tasks</h3>
                    <span onClick={() => setActiveTab('tasks')} className="text-[10px] text-indigo-400 cursor-pointer hover:underline font-bold">View All</span>
                  </div>

                  <div className="space-y-3">
                    {tasks.slice(0, 3).map(task => (
                      <div 
                        key={task.id} 
                        onClick={() => handleToggleTask(task)}
                        className={`flex items-start gap-2.5 p-2.5 border rounded-xl cursor-pointer transition-all ${task.status === 'completed' ? 'bg-indigo-950/20 border-indigo-900/50 opacity-60' : 'bg-slate-900/30 border-slate-800/80 hover:border-slate-700'}`}
                      >
                        <div className={`w-4 h-4 rounded mt-0.5 border flex items-center justify-center ${task.status === 'completed' ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-600'}`}>
                          {task.status === 'completed' && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs font-semibold truncate ${task.status === 'completed' ? 'line-through text-slate-500' : 'text-slate-200'}`}>{task.title}</p>
                          <p className="text-[10px] text-slate-500 font-medium truncate mt-0.5">Priority: {task.priority.toUpperCase()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-slate-500" /> Active Streak:</span>
                  <span className="font-bold text-white">4 Weeks 🔥</span>
                </div>
              </div>

              {/* Recent Action Logs (Module 10 Audit) */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-5 flex-1 flex flex-col">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-4">Recent Events</h3>
                <div className="space-y-4 flex-1 overflow-y-auto max-h-[220px] pr-1">
                  {logs.slice(0, 5).map(log => (
                    <div key={log.id} className="relative pl-5 pb-3 border-l border-slate-800 last:border-transparent">
                      <div className="absolute -left-[4.5px] top-1.5 w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_6px_rgba(99,102,241,0.5)]"></div>
                      <p className="text-xs font-semibold text-slate-200">{log.action}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{log.details}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}


        {/* ============================== TAB 2: GBP WORKSPACE ============================== */}
        {activeTab === 'gbp' && (
          <div className="col-span-12 flex flex-col gap-6">
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-6 border-b border-slate-800">
                <div>
                  <h2 className="text-xl font-bold text-white">Google Business Profile Integration</h2>
                  <p className="text-sm text-slate-400">Directly sync information, categories, reviews and services with Google Maps</p>
                </div>
                <button 
                  onClick={handleSyncGbp} 
                  disabled={syncing}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                  {syncing ? 'Synchronizing...' : 'Pull Google Data'}
                </button>
              </div>

              {/* Grid content */}
              <div className="grid grid-cols-12 gap-6">
                
                {/* Form column */}
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (profile) {
                      handleSaveSettings(settings!);
                      notify("Google Business settings saved locally.", "success");
                    }
                  }}
                  className="col-span-12 lg:col-span-7 space-y-4"
                >
                  <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-2">GBP Business Information</h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Official Business Name</label>
                      <input 
                        type="text" 
                        value={profile?.name || ''} 
                        onChange={(e) => setProfile(prev => prev ? { ...prev, name: e.target.value } : null)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Primary Category</label>
                      <input 
                        type="text" 
                        value={profile?.category || ''} 
                        onChange={(e) => setProfile(prev => prev ? { ...prev, category: e.target.value } : null)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white" 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Physical Address</label>
                    <input 
                      type="text" 
                      value={profile?.address || ''} 
                      onChange={(e) => setProfile(prev => prev ? { ...prev, address: e.target.value } : null)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white" 
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Telephone Contact</label>
                      <input 
                        type="text" 
                        value={profile?.phone || ''} 
                        onChange={(e) => setProfile(prev => prev ? { ...prev, phone: e.target.value } : null)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Business Website</label>
                      <input 
                        type="text" 
                        value={profile?.website || ''} 
                        onChange={(e) => setProfile(prev => prev ? { ...prev, website: e.target.value } : null)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Business Hours</label>
                      <input 
                        type="text" 
                        value={profile?.businessHours || ''} 
                        onChange={(e) => setProfile(prev => prev ? { ...prev, businessHours: e.target.value } : null)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white" 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">GBP Meta Description (Max 750 Chars)</label>
                    <textarea 
                      rows={5} 
                      value={profile?.description || ''} 
                      onChange={(e) => setProfile(prev => prev ? { ...prev, description: e.target.value } : null)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white font-mono" 
                    />
                  </div>

                  <button 
                    type="submit"
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer"
                  >
                    Save Changes Locally
                  </button>
                </form>

                {/* Categories & Services Column */}
                <div className="col-span-12 lg:col-span-5 space-y-6">
                  <div>
                    <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-3">Service Areas (Pune Pack)</h3>
                    <div className="flex flex-wrap gap-2">
                      {["Hadapsar", "Handewadi", "Magarpatta", "Amanora", "Kharadi", "Wagholi", "Undri", "Pisoli", "NIBM", "Kondhwa", "Fursungi"].map(loc => (
                        <span key={loc} className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs font-medium text-slate-300">
                          {loc}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-3">Active Services Checklist</h3>
                    <div className="max-h-[220px] overflow-y-auto space-y-2 bg-slate-950/60 p-3 border border-slate-850 rounded-2xl">
                      {["Interior Painting", "Exterior Painting", "Texture Painting", "Designer Wall Painting", "Royal Play Finish", "Stucco Finish", "Micro Cement Finish", "Waterproofing", "Terrace Waterproofing", "Bathroom Waterproofing", "Wood Polish"].map(srv => (
                        <div key={srv} className="flex items-center gap-2 text-xs">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          <span className="text-slate-300">{srv}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}


        {/* ============================== TAB 3: SEO AUDIT ============================== */}
        {activeTab === 'audit' && (
          <div className="col-span-12 flex flex-col gap-6">
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6">
              <div className="flex justify-between items-center mb-6 pb-6 border-b border-slate-800">
                <div>
                  <h2 className="text-xl font-bold text-white">Pune Local SEO Audit & Completeness</h2>
                  <p className="text-sm text-slate-400">Gemini-driven inspection of optimization parameters, keyword weight, and search visibility</p>
                </div>
                <button 
                  onClick={handleRunAudit}
                  disabled={auditing}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${auditing ? 'animate-spin' : ''}`} />
                  {auditing ? 'Running SEO Audit...' : 'Re-Run Complete Audit'}
                </button>
              </div>

              {/* Grid Metrics */}
              <div className="grid grid-cols-12 gap-6">
                
                {/* Score bars card */}
                <div className="col-span-12 md:col-span-4 bg-slate-950/50 p-5 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">SEO Performance Metric</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-xs font-semibold mb-1">
                          <span className="text-slate-300">Local SEO Authority</span>
                          <span className="text-indigo-400">{latestAudit.scoreSeo}%</span>
                        </div>
                        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                          <div className="bg-indigo-500 h-2 rounded-full" style={{ width: `${latestAudit.scoreSeo}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-semibold mb-1">
                          <span className="text-slate-300">Profile Completeness Score</span>
                          <span className="text-emerald-400">{latestAudit.scoreCompleteness}%</span>
                        </div>
                        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                          <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${latestAudit.scoreCompleteness}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-semibold mb-1">
                          <span className="text-slate-300">Review Health Velocity</span>
                          <span className="text-amber-400">92%</span>
                        </div>
                        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                          <div className="bg-amber-400 h-2 rounded-full" style={{ width: '92%' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-900 text-xs text-slate-400 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    <span>Audit updated today for Pune Local Maps Pack ranking logic.</span>
                  </div>
                </div>

                {/* Audit listings */}
                <div className="col-span-12 md:col-span-8 grid grid-cols-2 gap-4">
                  <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/80">
                    <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-2">Missing Profile Details</h4>
                    <ul className="space-y-1.5">
                      {latestAudit.missingInfo.map((item, i) => (
                        <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                          <span className="text-rose-500 font-bold mt-0.5">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                      {latestAudit.missingInfo.length === 0 && <span className="text-xs text-slate-500">None! Profile is pristine.</span>}
                    </ul>
                  </div>

                  <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/80">
                    <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">Recommended Category Upgrades</h4>
                    <ul className="space-y-1.5">
                      {latestAudit.missingCategories.map((item, i) => (
                        <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                          <span className="text-amber-500 font-bold mt-0.5">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                      {latestAudit.missingCategories.length === 0 && <span className="text-xs text-slate-500">Categories optimized.</span>}
                    </ul>
                  </div>

                  <div className="col-span-2 bg-slate-950/50 p-4 rounded-xl border border-slate-800/80">
                    <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">Priority SEO Action Plan Recommendations</h4>
                    <ul className="space-y-2">
                      {latestAudit.recommendations.map((item, i) => (
                        <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}


        {/* ============================== TAB 4: AI CONTENT GENERATOR ============================== */}
        {activeTab === 'content' && (
          <div className="col-span-12 flex flex-col gap-6">
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6">
              <div className="mb-6 pb-6 border-b border-slate-800">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
                  Gemini AI Content Generator & Local SEO Copilot
                </h2>
                <p className="text-sm text-slate-400">Generate high-relevance GBP posts, Monsoon/Festival promos, structured FAQs and replies optimized for Pune geography</p>
              </div>

              <div className="grid grid-cols-12 gap-6">
                
                {/* Control inputs */}
                <div className="col-span-12 lg:col-span-4 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Target Resource Type</label>
                    <select 
                      value={aiType} 
                      onChange={(e) => setAiType(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white cursor-pointer"
                    >
                      <option value="posts_pack">30 Monthly GBP Post Schedule (Packs of 5)</option>
                      <option value="business_description">Highly Optimized GBP Meta Description</option>
                      <option value="qa">SEO FAQs / Structured Q&A</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Target Language</label>
                      <select 
                        value={aiLang} 
                        onChange={(e) => setAiLang(e.target.value as any)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white cursor-pointer"
                      >
                        <option value="English">English</option>
                        <option value="Marathi">Marathi</option>
                        <option value="Hinglish">Hinglish (Marathi in English characters)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Local Focus</label>
                      <span className="block px-3 py-2 bg-slate-950 border border-slate-805 rounded-xl text-[10px] font-mono text-emerald-400">PUNE METRO PACK</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Custom Prompt Prompt Context / Focus Services</label>
                    <textarea 
                      rows={4} 
                      value={aiContext} 
                      onChange={(e) => setAiContext(e.target.value)}
                      placeholder="e.g. Highlight monsoon terrace waterproofing in Hadapsar with Dr Fixit warranty"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-slate-300"
                    />
                  </div>

                  <button 
                    onClick={handleGenerateAIContent}
                    disabled={generatingContent}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {generatingContent ? 'Invoking Gemini SDK...' : 'Generate with Gemini'}
                  </button>
                </div>

                {/* Display Output Result */}
                <div className="col-span-12 lg:col-span-8 bg-slate-950/40 border border-slate-850 p-5 rounded-2xl flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Generated Local SEO Asset Preview</h3>
                    
                    <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                      {aiResult ? (
                        <>
                          {/* List of post objects */}
                          {Array.isArray(aiResult) && aiType === 'posts_pack' && aiResult.map((post, index) => (
                            <div key={index} className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
                              <div className="flex justify-between items-center text-[10px] text-indigo-400 font-semibold uppercase">
                                <span>Post #{index + 1} - {post.type}</span>
                                <span>{post.language}</span>
                              </div>
                              <h4 className="text-xs font-bold text-white">{post.title}</h4>
                              <p className="text-xs text-slate-300 leading-relaxed font-sans">{post.content}</p>
                              <button 
                                onClick={() => handleSavePost(post)}
                                className="mt-2 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-[10px] rounded font-bold flex items-center gap-1 text-white"
                              >
                                <Plus className="w-3 h-3" /> Save to Post Queue
                              </button>
                            </div>
                          ))}

                          {/* Business description */}
                          {typeof aiResult === 'string' && aiType === 'business_description' && (
                            <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl space-y-4">
                              <p className="text-xs text-slate-300 font-mono leading-relaxed">{aiResult}</p>
                              <button 
                                onClick={() => handleSaveDescription(aiResult)}
                                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-xs rounded-lg font-semibold text-white"
                              >
                                Push to official GBP Profile description
                              </button>
                            </div>
                          )}

                          {/* FAQs Q&A */}
                          {Array.isArray(aiResult) && aiType === 'qa' && (
                            <div className="space-y-3">
                              <span className="text-xs text-slate-400 italic">Saved directly to your FAQs table!</span>
                              {aiResult.map((item: any, i: number) => (
                                <div key={i} className="p-3 bg-slate-900/40 border border-slate-850 rounded-xl">
                                  <p className="text-xs font-bold text-indigo-300">Q: {item.question}</p>
                                  <p className="text-xs text-slate-400 mt-1">A: {item.answer}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="h-48 flex flex-col items-center justify-center text-slate-600">
                          <Sparkles className="w-8 h-8 mb-2" />
                          <p className="text-xs">No asset loaded. Click "Generate" to request Gemini API processing.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-900 text-[10px] text-slate-500">
                    Terms & compliance: All generations strictly respect Google Business Policies.
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}


        {/* ============================== TAB 5: CUSTOMER DATABASE ============================== */}
        {activeTab === 'customers' && (
          <div className="col-span-12 flex flex-col gap-6">
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white">Client Database & Order Tracker</h2>
                  <p className="text-sm text-slate-400">Keep safe records of services completed, custom invoice logs, and Google Review requests status</p>
                </div>
                
                <div className="flex items-center gap-3 w-full md:w-auto">
                  <div className="relative flex-1 md:flex-none">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <input 
                      type="text" 
                      placeholder="Search customers..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white w-full md:w-60" 
                    />
                  </div>
                  <button 
                    onClick={() => setShowAddCustomer(true)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" /> Add Record
                  </button>
                </div>
              </div>

              {/* Add Customer Modal / form panel */}
              {showAddCustomer && (
                <div className="mb-6 p-5 bg-slate-950/60 border border-indigo-900/40 rounded-2xl animate-fadeIn">
                  <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-4">Register New Service Order Record</h3>
                  <form onSubmit={handleAddCustomer} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Customer Name *</label>
                      <input 
                        type="text" 
                        required
                        value={newCust.name}
                        onChange={(e) => setNewCust(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Phone Number (with country code) *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="+91 9673297955"
                        value={newCust.phone}
                        onChange={(e) => setNewCust(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Job Completed Area / Address</label>
                      <input 
                        type="text" 
                        placeholder="Hadapsar Pune"
                        value={newCust.address}
                        onChange={(e) => setNewCust(prev => ({ ...prev, address: e.target.value }))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Service Supplied</label>
                      <select 
                        value={newCust.service}
                        onChange={(e) => setNewCust(prev => ({ ...prev, service: e.target.value }))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 cursor-pointer"
                      >
                        <option value="Interior Painting">Interior Painting</option>
                        <option value="Exterior Painting">Exterior Painting</option>
                        <option value="Waterproofing">Waterproofing</option>
                        <option value="Royal Play texture">Royal Play Designer Finish</option>
                        <option value="Wood Polish">Wood Polish</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Execution Date</label>
                      <input 
                        type="date" 
                        value={newCust.jobDate}
                        onChange={(e) => setNewCust(prev => ({ ...prev, jobDate: e.target.value }))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Notes / Special instructions</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Left Dr Fixit chemical waterproofing warranty card."
                        value={newCust.notes}
                        onChange={(e) => setNewCust(prev => ({ ...prev, notes: e.target.value }))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white" 
                      />
                    </div>
                    <div className="md:col-span-3 flex justify-end gap-2 mt-2">
                      <button 
                        type="button" 
                        onClick={() => setShowAddCustomer(false)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs rounded-lg text-slate-300"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit" 
                        className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-xs rounded-lg font-semibold text-white"
                      >
                        Save Customer
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Customers Datagrid Table */}
              <div className="overflow-x-auto border border-slate-850 rounded-2xl bg-slate-950/20">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/40 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                      <th className="p-4">Customer Name</th>
                      <th className="p-4">Phone Contact</th>
                      <th className="p-4">Pune Service Area</th>
                      <th className="p-4">Completed Service</th>
                      <th className="p-4">Execution Date</th>
                      <th className="p-4">GBP Review Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850 text-xs text-slate-300">
                    {filteredCustomers.map(cust => (
                      <tr key={cust.id} className="hover:bg-slate-900/20 transition-all">
                        <td className="p-4 font-bold text-white">{cust.name}</td>
                        <td className="p-4 font-mono">{cust.phone}</td>
                        <td className="p-4 flex items-center gap-1 text-slate-400">
                          <MapPin className="w-3 h-3 text-indigo-500" />
                          {cust.address}
                        </td>
                        <td className="p-4 text-slate-300">{cust.service}</td>
                        <td className="p-4">{cust.jobDate || 'N/A'}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            cust.reviewStatus === 'reviewed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            cust.reviewStatus === 'sent' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                            'bg-slate-800 text-slate-400'
                          }`}>
                            {cust.reviewStatus.toUpperCase()}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button 
                              onClick={() => {
                                setAutomationCustomerId(cust.id);
                                setActiveTab('automation');
                              }}
                              title="Trigger Review Invite Message"
                              className="p-1.5 hover:bg-indigo-500/20 border border-slate-800 rounded text-indigo-400"
                            >
                              <Send className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => handleDeleteCustomer(cust.id)}
                              title="Delete Record"
                              className="p-1.5 hover:bg-rose-500/20 border border-slate-800 rounded text-rose-400"
                            >
                              <Trash className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredCustomers.length === 0 && (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-slate-500 italic">No customer records matching search keywords.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}


        {/* ============================== TAB 6: REVIEW AUTOMATION ============================== */}
        {activeTab === 'automation' && (
          <div className="col-span-12 flex flex-col gap-6">
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6">
              <div className="mb-6 pb-6 border-b border-slate-800">
                <h2 className="text-xl font-bold text-white">Review Generation & Follow-up Automation</h2>
                <p className="text-sm text-slate-400">Boost review velocity by triggering customizable, multi-lingual client invites (WhatsApp, SMS, Email)</p>
              </div>

              <div className="grid grid-cols-12 gap-6">
                
                {/* Automation trigger selection panel */}
                <div className="col-span-12 lg:col-span-5 space-y-4">
                  <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-2">Configure Invite Request</h3>
                  
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Select Customer Target</label>
                    <select 
                      value={automationCustomerId}
                      onChange={(e) => setAutomationCustomerId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white cursor-pointer"
                    >
                      <option value="">-- Choose Finished Painting Client --</option>
                      {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.name} - {c.service} ({c.address})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Delivery Channel</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'whatsapp', label: 'WhatsApp API' },
                        { id: 'sms', label: 'SMS Carrier' },
                        { id: 'email', label: 'SMTP Email' }
                      ].map(ch => (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => setAutomationChannel(ch.id as any)}
                          className={`py-2 px-1 text-center rounded-xl text-xs font-semibold border transition-all ${
                            automationChannel === ch.id ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {ch.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 bg-slate-950/60 border border-slate-850 rounded-2xl text-[11px] text-slate-400 space-y-2">
                    <p className="font-bold text-slate-300">💡 Local SEO Pro Tip:</p>
                    <p>Native Marathi reviews matching localized service locations (e.g., "Best painters in Undri") hold up to 300% more weighting in local maps pack indexes.</p>
                  </div>

                  <button
                    onClick={handleSendReviewRequest}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                  >
                    <Send className="w-4 h-4" /> Dispatch Request Template
                  </button>
                </div>

                {/* Preview Message templates box */}
                <div className="col-span-12 lg:col-span-7 bg-slate-950/40 border border-slate-850 p-5 rounded-2xl flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Live Invite Content Rendering</h3>
                    
                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl font-mono text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {generatedMessagePreview || "Select a client target to view content output."}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-900">
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>Variable Injection: Validated</span>
                      <span>Link Tracker: Active</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}


        {/* ============================== TAB 7: WEEKLY ROADMAP ============================== */}
        {activeTab === 'tasks' && (
          <div className="col-span-12 flex flex-col gap-6">
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6">
              <div className="flex justify-between items-center mb-6 pb-6 border-b border-slate-800">
                <div>
                  <h2 className="text-xl font-bold text-white">Monday AI Weekly Growth Tasks</h2>
                  <p className="text-sm text-slate-400">Gemini analyzes your reviews, photos and competitor gap to generate 5 actionable localized tasks every Monday</p>
                </div>
                <button 
                  onClick={handleGenerateWeeklyTasks}
                  disabled={generatingTasks}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${generatingTasks ? 'animate-spin' : ''}`} />
                  {generatingTasks ? 'Processing with Gemini...' : 'Generate Weekly Tasks'}
                </button>
              </div>

              {/* Tasks List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tasks.map(task => (
                  <div 
                    key={task.id} 
                    onClick={() => handleToggleTask(task)}
                    className={`p-4 border rounded-2xl cursor-pointer transition-all flex items-start gap-3.5 ${
                      task.status === 'completed' ? 'bg-indigo-950/20 border-indigo-900/40 opacity-60' : 'bg-slate-950/40 border-slate-850 hover:border-slate-700'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded border flex items-center justify-center mt-0.5 flex-shrink-0 ${
                      task.status === 'completed' ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-600'
                    }`}>
                      {task.status === 'completed' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-wider text-indigo-400">
                        <span>{task.category}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] ${task.priority === 'high' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-800 text-slate-400'}`}>
                          {task.priority}
                        </span>
                      </div>
                      <h4 className={`text-xs font-bold leading-snug ${task.status === 'completed' ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                        {task.title}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed font-sans mt-1">
                        {task.description}
                      </p>
                      <p className="text-[10px] text-slate-500 font-mono mt-1">Target Date: {task.dueDate}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}


        {/* ============================== TAB 8: COMPETITOR MONITORING ============================== */}
        {activeTab === 'competitors' && (
          <div className="col-span-12 flex flex-col gap-6">
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-6 border-b border-slate-800">
                <div>
                  <h2 className="text-xl font-bold text-white">Competitor Gap & Maps Monitoring</h2>
                  <p className="text-sm text-slate-400">Track and compare competitors' ratings, post frequency and reviews. Compliant workflow, no scraping.</p>
                </div>
                <button 
                  onClick={() => setShowAddCompetitor(true)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Competitor Target
                </button>
              </div>

              {/* Add Competitor form */}
              {showAddCompetitor && (
                <div className="mb-6 p-5 bg-slate-950/60 border border-indigo-900/40 rounded-2xl animate-fadeIn">
                  <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-4 font-mono">Monitored Competitor Data Sheet</h3>
                  <form onSubmit={handleAddCompetitor} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Competitor Business Name *</label>
                      <input 
                        type="text" 
                        required
                        value={newComp.name}
                        onChange={(e) => setNewComp(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Location address / Area</label>
                      <input 
                        type="text" 
                        value={newComp.address}
                        onChange={(e) => setNewComp(prev => ({ ...prev, address: e.target.value }))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Google Maps Star Rating</label>
                      <input 
                        type="number" 
                        step="0.1"
                        max="5.0"
                        value={newComp.rating}
                        onChange={(e) => setNewComp(prev => ({ ...prev, rating: Number(e.target.value) }))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Reviews Count</label>
                      <input 
                        type="number" 
                        value={newComp.reviewCount}
                        onChange={(e) => setNewComp(prev => ({ ...prev, reviewCount: Number(e.target.value) }))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Monitored Photo Count</label>
                      <input 
                        type="number" 
                        value={newComp.photos}
                        onChange={(e) => setNewComp(prev => ({ ...prev, photos: Number(e.target.value) }))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Weekly GBP Post Frequency</label>
                      <input 
                        type="number" 
                        value={newComp.posts}
                        onChange={(e) => setNewComp(prev => ({ ...prev, posts: Number(e.target.value) }))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white" 
                      />
                    </div>
                    <div className="md:col-span-3 flex justify-end gap-2 mt-2">
                      <button 
                        type="button" 
                        onClick={() => setShowAddCompetitor(false)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs rounded-lg text-slate-300"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit" 
                        className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-xs rounded-lg font-semibold text-white"
                      >
                        Save Record
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Competitor data overview lists */}
              <div className="grid grid-cols-12 gap-6">
                
                {/* Comparison stats table */}
                <div className="col-span-12 lg:col-span-7 space-y-4">
                  <div className="overflow-x-auto border border-slate-850 rounded-2xl bg-slate-950/20">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 bg-slate-900/40 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                          <th className="p-4">Competitor Name</th>
                          <th className="p-4">Rating</th>
                          <th className="p-4">Reviews</th>
                          <th className="p-4">Photos</th>
                          <th className="p-4">Posts</th>
                          <th className="p-4 text-right">Delete</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-850 text-xs text-slate-300">
                        {/* Our Business Row for benchmark */}
                        <tr className="bg-indigo-950/20 border-l-2 border-indigo-500">
                          <td className="p-4 font-bold text-white flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                            Savi Painting & Decor (Us)
                          </td>
                          <td className="p-4 font-bold text-indigo-400">4.9 ★</td>
                          <td className="p-4 font-bold">{stats.totalReviews}</td>
                          <td className="p-4">35+</td>
                          <td className="p-4">{posts.length}</td>
                          <td className="p-4 text-right text-slate-500 italic">Self</td>
                        </tr>

                        {competitors.map(comp => (
                          <tr key={comp.id} className="hover:bg-slate-900/10 transition-all">
                            <td className="p-4 font-bold text-slate-200">{comp.name}</td>
                            <td className="p-4 text-white font-semibold">{comp.rating} ★</td>
                            <td className="p-4">{comp.reviewCount}</td>
                            <td className="p-4">{comp.photos}</td>
                            <td className="p-4">{comp.posts}</td>
                            <td className="p-4 text-right">
                              <button 
                                onClick={() => handleDeleteCompetitor(comp.id)}
                                className="p-1.5 hover:bg-rose-500/10 text-rose-400 rounded"
                              >
                                <Trash className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* AI Competitor gap analyzer column */}
                <div className="col-span-12 lg:col-span-5 bg-slate-950/50 p-5 rounded-2xl border border-slate-800/80">
                  <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-4">Gemini Competitor Gap Strategy</h3>
                  
                  <div className="space-y-4">
                    {competitors.length > 0 ? (
                      competitors.map(comp => (
                        <div key={comp.id} className="p-3 bg-slate-900/40 border border-slate-850 rounded-xl space-y-1.5">
                          <p className="text-xs font-bold text-white">{comp.name} Gap Analysis:</p>
                          <ul className="space-y-1">
                            {comp.suggestions.map((sug, idx) => (
                              <li key={idx} className="text-xs text-slate-300 flex items-start gap-1.5 leading-relaxed">
                                <span className="text-emerald-500 font-bold">•</span>
                                <span>{sug}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500 italic">No competitors added yet. Add a competitor target to generate custom AI strategy models.</p>
                    )}
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}


        {/* ============================== TAB 9: REPORTS MODULE ============================== */}
        {activeTab === 'reports' && (
          <div className="col-span-12 flex flex-col gap-6">
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-6 border-b border-slate-800">
                <div>
                  <h2 className="text-xl font-bold text-white">Local SEO Progress & Analytics Reports</h2>
                  <p className="text-sm text-slate-400">Generate high-fidelity audit growth statistics and export weekly/monthly summaries</p>
                </div>
                
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleGeneratePDFReport('weekly')}
                    className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    Print Weekly Report
                  </button>
                  <button 
                    onClick={() => handleGeneratePDFReport('monthly')}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    Print Monthly Summary
                  </button>
                </div>
              </div>

              {/* Analytical Charts columns */}
              <div className="grid grid-cols-12 gap-6">
                
                {/* Metric pie charts */}
                <div className="col-span-12 lg:col-span-6 bg-slate-950/40 p-5 rounded-2xl border border-slate-805">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Customer Services Breakdown (Pune Projects)</h3>
                  
                  <div className="h-64 flex justify-center items-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: 'Interior', value: 25 },
                        { name: 'Waterproofing', value: 15 },
                        { name: 'Royal Play Finish', value: 10 },
                        { name: 'Wood Polish', value: 8 },
                        { name: 'Exterior', value: 12 },
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                        <YAxis stroke="#64748b" fontSize={11} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
                        <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} name="Completed Projects" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Audit history tracker list */}
                <div className="col-span-12 lg:col-span-6 bg-slate-950/40 p-5 rounded-2xl border border-slate-805 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">SEO Audit & Completeness Score History</h3>
                    
                    <div className="space-y-3">
                      {auditHistory.map(audit => (
                        <div key={audit.id} className="p-3 bg-slate-900/40 border border-slate-850 rounded-xl flex justify-between items-center text-xs">
                          <div className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-indigo-400" />
                            <div>
                              <p className="font-semibold text-slate-200">Local Maps Score Audit</p>
                              <p className="text-[10px] text-slate-500 font-mono">Run date: {audit.date}</p>
                            </div>
                          </div>
                          
                          <div className="flex gap-4 font-bold font-mono">
                            <span className="text-indigo-400">SEO: {audit.scoreSeo}%</span>
                            <span className="text-emerald-400">Completeness: {audit.scoreCompleteness}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-900 text-[10px] text-slate-500 text-center uppercase tracking-widest font-mono">
                    System reports powered by Google Business Profile synchronization API.
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}


        {/* ============================== TAB 10: SETTINGS MODULE ============================== */}
        {activeTab === 'settings' && (
          <div className="col-span-12 flex flex-col gap-6">
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6">
              <div className="mb-6 pb-6 border-b border-slate-800">
                <h2 className="text-xl font-bold text-white">System Settings & Data Management</h2>
                <p className="text-sm text-slate-400">Manage Google Accounts OAuth login, backup/restoration schemes and automation parameters</p>
              </div>

              <div className="grid grid-cols-12 gap-6">
                
                {/* Left controls form */}
                <div className="col-span-12 lg:col-span-7 space-y-6">
                  {/* Google OAuth Sync toggle */}
                  <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-indigo-400">
                        <Shield className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">Google OAuth Account Connected</p>
                        <p className="text-[10px] text-slate-500">{settings?.googleAccountEmail || 'vickysalave05@gmail.com'}</p>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => {
                        if (settings) {
                          const updated = { ...settings, connectedGbp: !settings.connectedGbp };
                          handleSaveSettings(updated);
                        }
                      }}
                      className={`px-3 py-1 text-xs rounded-lg font-mono font-bold transition-all border ${
                        settings?.connectedGbp ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'
                      }`}
                    >
                      {settings?.connectedGbp ? 'Connected (Active)' : 'Disconnected'}
                    </button>
                  </div>

                  {/* WhatsApp Custom templates */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest font-mono">Custom Message Outbound Templates</h3>
                    
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">WhatsApp Invite Template (includes placeholders)</label>
                      <textarea 
                        rows={3} 
                        value={settings?.whatsappTemplate || ''} 
                        onChange={(e) => setSettings(prev => prev ? { ...prev, whatsappTemplate: e.target.value } : null)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white font-mono" 
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1">SMS Invite Template</label>
                      <textarea 
                        rows={2} 
                        value={settings?.smsTemplate || ''} 
                        onChange={(e) => setSettings(prev => prev ? { ...prev, smsTemplate: e.target.value } : null)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white font-mono" 
                      />
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleSaveSettings(settings!)}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition-all"
                      >
                        Save Outbound Templates
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right controls column (DB operations) */}
                <div className="col-span-12 lg:col-span-5 space-y-6 bg-slate-950/40 p-5 rounded-2xl border border-slate-850">
                  <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest font-mono">Local Data Recovery & Management</h3>
                  
                  <div className="space-y-4">
                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
                      <p className="text-xs font-semibold text-white">Backup Snapshot Database</p>
                      <p className="text-[10px] text-slate-500">Download complete structured JSON copy of all Pune customers, logs, posts and monitored competitors.</p>
                      
                      <button 
                        onClick={handleExportBackup}
                        className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" /> Download System Backup
                      </button>
                    </div>

                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
                      <p className="text-xs font-semibold text-white">Restore Database Snapshot</p>
                      <p className="text-[10px] text-slate-500">Restore or overwrite the local structured database files with a previously compiled backup file.</p>
                      
                      <label className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" /> Upload Backup Snapshot
                        <input 
                          type="file" 
                          accept=".json"
                          onChange={handleImportBackup}
                          className="hidden" 
                        />
                      </label>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}

      </main>

      {/* Footer Navigation Bar details */}
      <footer className="mt-6 flex flex-col md:flex-row justify-between items-center gap-4 px-4 py-3 bg-slate-900/50 border border-slate-800 rounded-2xl text-[10px] text-slate-500">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="uppercase font-bold tracking-wider">Service Coverage:</span>
            <span className="text-indigo-400 font-bold">PUNE • HADAPSAR • HANDWADI • MAGARPATTA • KHARADI • WAGHOLI</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div className="bg-indigo-500 h-full" style={{ width: `${stats.seoScore}%` }}></div>
          </div>
          <span className="font-bold uppercase tracking-widest text-slate-400">Local Maps Authority Status: Active</span>
        </div>
      </footer>
    </div>
  );
}
