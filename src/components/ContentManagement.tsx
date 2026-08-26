import React, { useState, useEffect, useCallback } from 'react';
import { 
  FileText, 
  Calendar, 
  Megaphone, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  CheckCircle, 
  AlertTriangle, 
  Upload, 
  X,
  Layout,
  Image as ImageIcon,
  Copy,
  Globe,
  Sparkles,
  Check,
  FolderOpen,
  Star
} from 'lucide-react';
import { safeFetchJson, renderText } from '../lib/api';
import type { NewsArticle, CollegeEvent, Announcement, Campus, MediaItem, HomepageContent, MediaCategory } from '../types';

interface ContentManagementProps {
  adminName: string;
}

type ContentTab = 'HOMEPAGE' | 'NEWS' | 'EVENTS' | 'ANNOUNCEMENTS' | 'MEDIA';

export const ContentManagement: React.FC<ContentManagementProps> = ({ adminName }) => {
  const [activeTab, setActiveTab] = useState<ContentTab>('HOMEPAGE');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Data lists
  const [newsList, setNewsList] = useState<NewsArticle[]>([]);
  const [eventsList, setEventsList] = useState<CollegeEvent[]>([]);
  const [announcementsList, setAnnouncementsList] = useState<Announcement[]>([]);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [homepageData, setHomepageData] = useState<HomepageContent | null>(null);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [campusFilter, setCampusFilter] = useState<string>('ALL');
  const [mediaCategoryFilter, setMediaCategoryFilter] = useState<string>('ALL');

  // Modal State for News/Events/Announcements
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [modalType, setModalType] = useState<ContentTab>('NEWS');

  // Modal State for Media Upload
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaCategory, setMediaCategory] = useState<MediaCategory>('Gallery');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Delete Confirmation
  const [deleteTarget, setDeleteTarget] = useState<{ type: ContentTab; id: string; title: string } | null>(null);

  // Form states
  const [formData, setFormData] = useState<any>({});
  const [uploadingImage, setUploadingImage] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [newsRes, eventsRes, annRes, campusRes, homepageRes, mediaRes] = await Promise.all([
        safeFetchJson('/api/admin/news').catch(() => []),
        safeFetchJson('/api/admin/events').catch(() => []),
        safeFetchJson('/api/admin/announcements').catch(() => []),
        safeFetchJson('/api/admin/campuses').catch(() => []),
        safeFetchJson('/api/admin/homepage').catch(() => null),
        safeFetchJson('/api/admin/media').catch(() => [])
      ]);
      setNewsList(Array.isArray(newsRes) ? newsRes : []);
      setEventsList(Array.isArray(eventsRes) ? eventsRes : []);
      setAnnouncementsList(Array.isArray(annRes) ? annRes : []);
      setCampuses(Array.isArray(campusRes) ? campusRes : (campusRes.campuses || []));
      if (homepageRes) setHomepageData(homepageRes);
      setMediaList(Array.isArray(mediaRes) ? mediaRes : []);
    } catch (err: any) {
      setError(err.message || 'Failed to load content management data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSaveHomepage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!homepageData) return;
    setLoading(true);
    setError(null);
    try {
      await safeFetchJson('/api/admin/homepage', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ homepage: homepageData, adminName })
      });
      setSuccessMessage('Homepage content updated successfully!');
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      setError(err.message || 'Failed to update homepage content.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = (type: ContentTab) => {
    setModalType(type);
    setEditingItem(null);
    if (type === 'NEWS') {
      setFormData({
        title: '',
        summary: '',
        content: '',
        imageUrl: '',
        category: 'General',
        campusId: campuses[0]?.id || 'dire_dawa',
        status: 'PUBLISHED',
        published: true,
        featured: false
      });
    } else if (type === 'EVENTS') {
      setFormData({
        title: '',
        description: '',
        eventDate: new Date().toISOString().split('T')[0],
        startTime: '09:00 AM',
        endTime: '04:00 PM',
        location: 'Dire Dawa Campus Assembly Hall',
        organizer: 'College Administration',
        campusId: campuses[0]?.id || 'dire_dawa',
        imageUrl: '',
        status: 'PUBLISHED',
        published: true,
        featured: false
      });
    } else if (type === 'ANNOUNCEMENTS') {
      setFormData({
        title: '',
        content: '',
        priority: 'MEDIUM',
        category: 'General',
        startDate: new Date().toISOString().split('T')[0],
        expiryDate: '',
        campusId: campuses[0]?.id || 'dire_dawa',
        imageUrl: '',
        status: 'PUBLISHED',
        published: true
      });
    }
    setIsModalOpen(true);
  };

  const handleOpenEdit = (type: ContentTab, item: any) => {
    setModalType(type);
    setEditingItem(item);
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result as string;
        const res = await safeFetchJson('/api/cloudinary/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ file: base64Data, folder: 'cms_content' })
        }).catch(() => null);

        if (res && res.url) {
          setFormData((prev: any) => ({ ...prev, imageUrl: res.url }));
        } else {
          setFormData((prev: any) => ({ ...prev, imageUrl: base64Data }));
        }
        setUploadingImage(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error('Image upload failed:', err);
      setUploadingImage(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      let endpoint = '/api/admin/news';
      if (modalType === 'EVENTS') endpoint = '/api/admin/events';
      if (modalType === 'ANNOUNCEMENTS') endpoint = '/api/admin/announcements';

      const payload = { ...formData, adminName };

      if (editingItem) {
        await safeFetchJson(`${endpoint}/${editingItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        setSuccessMessage('Content updated successfully.');
      } else {
        await safeFetchJson(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        setSuccessMessage('Content created successfully.');
      }

      setIsModalOpen(false);
      void loadData();
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      setError(err.message || 'Failed to save content.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setLoading(true);
    try {
      let endpoint = '/api/admin/news';
      if (deleteTarget.type === 'EVENTS') endpoint = '/api/admin/events';
      if (deleteTarget.type === 'ANNOUNCEMENTS') endpoint = '/api/admin/announcements';
      if (deleteTarget.type === 'MEDIA') endpoint = '/api/admin/media';

      await safeFetchJson(`${endpoint}/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminName })
      });
      setDeleteTarget(null);
      setSuccessMessage('Item deleted successfully.');
      void loadData();
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      setError(err.message || 'Failed to delete item.');
    } finally {
      setLoading(false);
    }
  };

  const togglePublish = async (type: ContentTab, item: any) => {
    setLoading(true);
    try {
      let endpoint = '/api/admin/news';
      if (type === 'EVENTS') endpoint = '/api/admin/events';
      if (type === 'ANNOUNCEMENTS') endpoint = '/api/admin/announcements';

      const newPublished = !item.published;
      const newStatus = newPublished ? 'PUBLISHED' : 'DRAFT';

      await safeFetchJson(`${endpoint}/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: newPublished, status: newStatus, adminName })
      });
      setSuccessMessage(`Status updated to ${newStatus}.`);
      void loadData();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update publication status.');
    } finally {
      setLoading(false);
    }
  };

  const handleMediaFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleUploadMediaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewUrl) {
      setError('Please select an image file to upload.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await safeFetchJson('/api/admin/media/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: mediaTitle || selectedFile?.name || 'Uploaded Media',
          category: mediaCategory,
          file: previewUrl,
          adminName
        })
      });
      setSuccessMessage('Media uploaded successfully!');
      setIsMediaModalOpen(false);
      setMediaTitle('');
      setSelectedFile(null);
      setPreviewUrl(null);
      void loadData();
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      setError(err.message || 'Failed to upload media.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  // Filter logic
  const filterItems = (list: any[]) => {
    return list.filter(item => {
      const matchesSearch = (item.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (item.summary || item.description || item.content || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter || (statusFilter === 'PUBLISHED' && item.published);
      const matchesCampus = campusFilter === 'ALL' || item.campusId === campusFilter;
      return matchesSearch && matchesStatus && matchesCampus;
    });
  };

  const filterMedia = (list: MediaItem[]) => {
    return list.filter(m => {
      const matchesSearch = (m.title || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = mediaCategoryFilter === 'ALL' || m.category === mediaCategoryFilter;
      return matchesSearch && matchesCategory;
    });
  };

  const currentList = activeTab === 'NEWS' ? filterItems(newsList) :
                      activeTab === 'EVENTS' ? filterItems(eventsList) : filterItems(announcementsList);

  return (
    <div className="space-y-6">
      
      {/* Top Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <span className="inline-block px-3 py-1 bg-[#002244]/10 text-[#002244] text-xs font-bold uppercase tracking-wider rounded-md mb-1">
            OL-BRIGHT Content Management &amp; Public CMS
          </span>
          <h2 className="text-2xl font-black font-serif text-[#002244]">Website &amp; CMS Operations Center</h2>
          <p className="text-sm text-slate-600">
            Control the live public website, homepage sections, news articles, campus events, and Cloudinary media library.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {activeTab === 'MEDIA' ? (
            <button
              onClick={() => setIsMediaModalOpen(true)}
              className="flex items-center gap-2 bg-[#C59B27] hover:bg-[#b08820] text-[#002244] font-bold px-5 py-2.5 rounded-xl shadow-md transition-all text-sm"
            >
              <Upload className="h-4 w-4" />
              Upload New Media
            </button>
          ) : activeTab !== 'HOMEPAGE' ? (
            <button
              onClick={() => handleOpenCreate(activeTab)}
              className="flex items-center gap-2 bg-[#C59B27] hover:bg-[#b08820] text-[#002244] font-bold px-5 py-2.5 rounded-xl shadow-md transition-all text-sm"
            >
              <Plus className="h-4 w-4" />
              Create {activeTab === 'NEWS' ? 'News Article' : activeTab === 'EVENTS' ? 'Upcoming Event' : 'Announcement'}
            </button>
          ) : (
            <button
              onClick={handleSaveHomepage}
              disabled={loading}
              className="flex items-center gap-2 bg-[#002244] hover:bg-[#001730] text-white font-bold px-5 py-2.5 rounded-xl shadow-md transition-all text-sm disabled:opacity-50"
            >
              <CheckCircle className="h-4 w-4 text-[#C59B27]" />
              Save Homepage Changes
            </button>
          )}
        </div>
      </div>

      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center gap-3 text-sm font-medium">
          <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl flex items-center gap-3 text-sm font-medium">
          <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('HOMEPAGE')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'HOMEPAGE'
              ? 'border-[#C59B27] text-[#002244] bg-amber-50/50 rounded-t-xl'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layout className="h-4 w-4" />
          Homepage Editor
        </button>
        <button
          onClick={() => setActiveTab('NEWS')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'NEWS'
              ? 'border-[#C59B27] text-[#002244] bg-amber-50/50 rounded-t-xl'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="h-4 w-4" />
          News Articles ({newsList.length})
        </button>
        <button
          onClick={() => setActiveTab('EVENTS')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'EVENTS'
              ? 'border-[#C59B27] text-[#002244] bg-amber-50/50 rounded-t-xl'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="h-4 w-4" />
          Upcoming Events ({eventsList.length})
        </button>
        <button
          onClick={() => setActiveTab('ANNOUNCEMENTS')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'ANNOUNCEMENTS'
              ? 'border-[#C59B27] text-[#002244] bg-amber-50/50 rounded-t-xl'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Megaphone className="h-4 w-4" />
          Notice Board ({announcementsList.length})
        </button>
        <button
          onClick={() => setActiveTab('MEDIA')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'MEDIA'
              ? 'border-[#C59B27] text-[#002244] bg-amber-50/50 rounded-t-xl'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ImageIcon className="h-4 w-4" />
          Media Library ({mediaList.length})
        </button>
      </div>

      {/* HOMEPAGE EDITOR TAB */}
      {activeTab === 'HOMEPAGE' && homepageData && (
        <form onSubmit={handleSaveHomepage} className="space-y-6">
          
          {/* Announcement Bar Settings */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-[#002244] flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#C59B27]" />
                Top Announcement Bar
              </h3>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={homepageData.announcementBar?.enabled ?? true}
                  onChange={(e) =>
                    setHomepageData({
                      ...homepageData,
                      announcementBar: { ...homepageData.announcementBar, enabled: e.target.checked }
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#002244]"></div>
                <span className="ml-3 text-xs font-bold text-slate-700">Display on Public Website</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Badge Text (English)</label>
                <input
                  type="text"
                  value={homepageData.announcementBar?.badgeText?.en || ''}
                  onChange={(e) =>
                    setHomepageData({
                      ...homepageData,
                      announcementBar: {
                        ...homepageData.announcementBar,
                        badgeText: { ...homepageData.announcementBar?.badgeText, en: e.target.value }
                      }
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Link Destination URL</label>
                <input
                  type="text"
                  value={homepageData.announcementBar?.linkUrl || ''}
                  onChange={(e) =>
                    setHomepageData({
                      ...homepageData,
                      announcementBar: { ...homepageData.announcementBar, linkUrl: e.target.value }
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Announcement Message (English)</label>
                <input
                  type="text"
                  value={homepageData.announcementBar?.text?.en || ''}
                  onChange={(e) =>
                    setHomepageData({
                      ...homepageData,
                      announcementBar: {
                        ...homepageData.announcementBar,
                        text: { ...homepageData.announcementBar?.text, en: e.target.value }
                      }
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
            </div>
          </div>

          {/* Hero Section */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-[#002244] border-b pb-3 flex items-center gap-2">
              <Globe className="h-5 w-5 text-[#C59B27]" />
              Hero Header &amp; Call to Action
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Hero Badge Text</label>
                <input
                  type="text"
                  value={homepageData.hero?.badgeText?.en || ''}
                  onChange={(e) =>
                    setHomepageData({
                      ...homepageData,
                      hero: { ...homepageData.hero, badgeText: { ...homepageData.hero?.badgeText, en: e.target.value } }
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Hero Featured Image URL</label>
                <input
                  type="text"
                  value={homepageData.hero?.heroImageUrl || ''}
                  onChange={(e) =>
                    setHomepageData({
                      ...homepageData,
                      hero: { ...homepageData.hero, heroImageUrl: e.target.value }
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Hero Main Title (English)</label>
                <input
                  type="text"
                  value={homepageData.hero?.title?.en || ''}
                  onChange={(e) =>
                    setHomepageData({
                      ...homepageData,
                      hero: { ...homepageData.hero, title: { ...homepageData.hero?.title, en: e.target.value } }
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl text-sm font-bold"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Hero Subtitle (English)</label>
                <textarea
                  rows={2}
                  value={homepageData.hero?.subtitle?.en || ''}
                  onChange={(e) =>
                    setHomepageData({
                      ...homepageData,
                      hero: { ...homepageData.hero, subtitle: { ...homepageData.hero?.subtitle, en: e.target.value } }
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Primary Button Label</label>
                <input
                  type="text"
                  value={homepageData.hero?.primaryCtaText?.en || ''}
                  onChange={(e) =>
                    setHomepageData({
                      ...homepageData,
                      hero: { ...homepageData.hero, primaryCtaText: { ...homepageData.hero?.primaryCtaText, en: e.target.value } }
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Primary Button Link</label>
                <input
                  type="text"
                  value={homepageData.hero?.primaryCtaLink || ''}
                  onChange={(e) =>
                    setHomepageData({
                      ...homepageData,
                      hero: { ...homepageData.hero, primaryCtaLink: e.target.value }
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
            </div>
          </div>

          {/* Accreditation & Quality Section */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-[#002244] border-b pb-3 flex items-center gap-2">
              <Star className="h-5 w-5 text-[#C59B27]" />
              Accreditation Banner
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Accreditation Title (English)</label>
                <input
                  type="text"
                  value={homepageData.accreditation?.title?.en || ''}
                  onChange={(e) =>
                    setHomepageData({
                      ...homepageData,
                      accreditation: { ...homepageData.accreditation, title: { ...homepageData.accreditation?.title, en: e.target.value } }
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Accreditation Badge Text</label>
                <input
                  type="text"
                  value={homepageData.accreditation?.badgeText?.en || ''}
                  onChange={(e) =>
                    setHomepageData({
                      ...homepageData,
                      accreditation: { ...homepageData.accreditation, badgeText: { ...homepageData.accreditation?.badgeText, en: e.target.value } }
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Accreditation Body Description</label>
                <textarea
                  rows={2}
                  value={homepageData.accreditation?.body?.en || ''}
                  onChange={(e) =>
                    setHomepageData({
                      ...homepageData,
                      accreditation: { ...homepageData.accreditation, body: { ...homepageData.accreditation?.body, en: e.target.value } }
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="bg-[#002244] hover:bg-[#001730] text-white font-bold px-8 py-3 rounded-xl shadow-lg transition-all text-sm disabled:opacity-50"
            >
              Save Homepage Changes
            </button>
          </div>
        </form>
      )}

      {/* MEDIA LIBRARY TAB */}
      {activeTab === 'MEDIA' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search media assets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
              <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Category:</span>
              {(['ALL', 'Logo', 'Graduation', 'Campus', 'Students', 'Events', 'News', 'Programs', 'Facilities', 'Community', 'Gallery'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setMediaCategoryFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
                    mediaCategoryFilter === cat ? 'bg-[#002244] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filterMedia(mediaList).map((media) => (
              <div key={media.id} className="group bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-all">
                <div className="relative aspect-video bg-slate-100 overflow-hidden">
                  <img src={media.url} alt={media.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <span className="absolute top-2 left-2 bg-[#002244]/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-sm">
                    {media.category}
                  </span>
                </div>
                <div className="p-3 space-y-2">
                  <h4 className="text-xs font-bold text-slate-800 line-clamp-1" title={media.title}>
                    {media.title}
                  </h4>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-xs">
                    <button
                      onClick={() => copyToClipboard(media.url)}
                      className="inline-flex items-center gap-1 text-slate-600 hover:text-[#002244] font-medium"
                      title="Copy URL"
                    >
                      {copiedUrl === media.url ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span className="text-emerald-600 font-bold">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy URL</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => setDeleteTarget({ type: 'MEDIA', id: media.id, title: media.title })}
                      className="text-rose-500 hover:text-rose-700 p-1 rounded-md hover:bg-rose-50 transition-colors"
                      title="Delete asset"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filterMedia(mediaList).length === 0 && (
            <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-500">
              <FolderOpen className="h-10 w-10 mx-auto text-slate-400 mb-2" />
              <p className="font-bold">No media assets found</p>
              <p className="text-xs text-slate-400">Upload new images or adjust filter settings above.</p>
            </div>
          )}
        </div>
      )}

      {/* NEWS, EVENTS, ANNOUNCEMENTS LIST VIEWS */}
      {(activeTab === 'NEWS' || activeTab === 'EVENTS' || activeTab === 'ANNOUNCEMENTS') && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder={`Search ${activeTab.toLowerCase()}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-slate-50"
              >
                <option value="ALL">All Statuses</option>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
              </select>
              <select
                value={campusFilter}
                onChange={(e) => setCampusFilter(e.target.value)}
                className="px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-slate-50"
              >
                <option value="ALL">All Campuses</option>
                {campuses.map(c => (
                  <option key={c.id} value={c.id}>{renderText(c.name, c.id)}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-600">
                  <tr>
                    <th className="p-4">Title / Summary</th>
                    <th className="p-4">Campus &amp; Category</th>
                    <th className="p-4">Status &amp; Visibility</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {currentList.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 max-w-md">
                        <div className="flex gap-3 items-start">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0 border" />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-slate-100 shrink-0 flex items-center justify-center text-slate-400">
                              <ImageIcon className="h-5 w-5" />
                            </div>
                          )}
                          <div>
                            <h4 className="font-bold text-slate-800 line-clamp-1">{item.title}</h4>
                            <p className="text-xs text-slate-500 line-clamp-1">
                              {item.summary || item.description || item.content}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <div className="text-xs font-bold text-[#002244]">
                          {renderText(campuses.find(c => c.id === item.campusId)?.name || item.campusId, 'All Campuses')}
                        </div>
                        <span className="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full inline-block mt-1">
                          {item.category || item.priority || 'General'}
                        </span>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <button
                          onClick={() => togglePublish(activeTab, item)}
                          className={`px-2.5 py-1 text-xs font-bold rounded-full transition-all ${
                            item.published
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                          }`}
                        >
                          {item.published ? 'Published' : 'Draft / Hidden'}
                        </button>
                      </td>
                      <td className="p-4 text-right whitespace-nowrap space-x-2">
                        <button
                          onClick={() => handleOpenEdit(activeTab, item)}
                          className="p-2 text-slate-600 hover:text-[#002244] hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget({ type: activeTab, id: item.id, title: item.title })}
                          className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {currentList.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-500">
                        No content matches your search query.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* CREATE/EDIT CONTENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-[#002244]">
                {editingItem ? 'Edit' : 'Create'} {modalType === 'NEWS' ? 'News Article' : modalType === 'EVENTS' ? 'Campus Event' : 'Announcement'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={formData.title || ''}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>

              {modalType === 'NEWS' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Short Excerpt / Summary</label>
                    <input
                      type="text"
                      value={formData.summary || ''}
                      onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Full Article Content</label>
                    <textarea
                      rows={5}
                      value={formData.content || ''}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl text-sm"
                    />
                  </div>
                </>
              )}

              {modalType === 'EVENTS' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Event Date</label>
                      <input
                        type="date"
                        required
                        value={formData.eventDate || ''}
                        onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
                      <input
                        type="text"
                        value={formData.location || ''}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                    <textarea
                      rows={4}
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl text-sm"
                    />
                  </div>
                </>
              )}

              {modalType === 'ANNOUNCEMENTS' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Notice Content</label>
                  <textarea
                    rows={4}
                    required
                    value={formData.content || ''}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Campus</label>
                  <select
                    value={formData.campusId || 'dire_dawa'}
                    onChange={(e) => setFormData({ ...formData, campusId: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl text-sm bg-slate-50"
                  >
                    {campuses.map(c => (
                      <option key={c.id} value={c.id}>{renderText(c.name, c.id)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Image URL or Upload</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="https://..."
                      value={formData.imageUrl || ''}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl text-sm"
                    />
                    <label className="bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer shrink-0 flex items-center justify-center">
                      <Upload className="h-4 w-4" />
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border text-slate-600 font-bold text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || uploadingImage}
                  className="px-5 py-2.5 rounded-xl bg-[#002244] text-white font-bold text-sm hover:bg-[#001730]"
                >
                  Save {modalType}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MEDIA UPLOAD MODAL */}
      {isMediaModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-[#002244]">Upload Media to Cloudinary</h3>
              <button onClick={() => setIsMediaModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUploadMediaSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Title / Caption</label>
                <input
                  type="text"
                  placeholder="e.g. Graduation Ceremony 2026"
                  value={mediaTitle}
                  onChange={(e) => setMediaTitle(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                <select
                  value={mediaCategory}
                  onChange={(e) => setMediaCategory(e.target.value as MediaCategory)}
                  className="w-full px-3 py-2 border rounded-xl text-sm bg-slate-50"
                >
                  {(['Logo', 'Graduation', 'Campus', 'Students', 'Events', 'News', 'Programs', 'Facilities', 'Community', 'Gallery'] as const).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Image File</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleMediaFileChange}
                  className="w-full text-xs"
                />
              </div>

              {previewUrl && (
                <div className="aspect-video bg-slate-100 rounded-xl overflow-hidden border">
                  <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setIsMediaModalOpen(false)}
                  className="px-4 py-2 rounded-xl border text-slate-600 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !previewUrl}
                  className="px-5 py-2.5 rounded-xl bg-[#002244] text-white font-bold text-xs hover:bg-[#001730] disabled:opacity-50"
                >
                  Upload Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <div className="text-center space-y-2">
              <AlertTriangle className="h-10 w-10 text-rose-500 mx-auto" />
              <h3 className="text-base font-bold text-slate-900">Confirm Deletion</h3>
              <p className="text-xs text-slate-600">
                Are you sure you want to delete <span className="font-bold text-slate-800">"{deleteTarget.title}"</span>? This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 rounded-xl border text-slate-600 font-bold text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
