/* ============================================================
   ProjectPilot - Authentication & Mock Data Module
   ============================================================ */

'use strict';

const Auth = (() => {

  const SESSION_KEY = 'pp_session';
  const USERS_KEY   = 'pp_users';

  /* ---------- Mock Users ---------- */
  const DEFAULT_USERS = [
    { id: 1, name: '林志明',  email: 'admin@projectpilot.tw',   password: 'admin123',  role: 'admin',   title: 'IT 部門主管',   avatar: null },
    { id: 2, name: '陳雅婷',  email: 'pm@projectpilot.tw',      password: 'pm123456',  role: 'pm',      title: '專案經理',      avatar: null },
    { id: 3, name: '王建國',  email: 'dev@projectpilot.tw',     password: 'dev123456', role: 'member',  title: '資深工程師',    avatar: null },
    { id: 4, name: '李美惠',  email: 'qa@projectpilot.tw',      password: 'qa123456',  role: 'member',  title: 'QA 工程師',     avatar: null },
    { id: 5, name: '張大偉',  email: 'analyst@projectpilot.tw', password: 'ana12345', role: 'viewer',  title: '業務分析師',    avatar: null },
  ];

  const getUsers = () => {
    const stored = Utils.storage.get(USERS_KEY);
    if (!stored) { Utils.storage.set(USERS_KEY, DEFAULT_USERS); return DEFAULT_USERS; }
    return stored;
  };

  /* ---------- Session Management ---------- */
  const getSession = () => Utils.storage.get(SESSION_KEY);

  const setSession = (user) => {
    const session = {
      id: user.id, name: user.name, email: user.email,
      role: user.role, title: user.title,
      loginAt: new Date().toISOString(),
    };
    Utils.storage.set(SESSION_KEY, session);
    return session;
  };

  const clearSession = () => Utils.storage.remove(SESSION_KEY);

  const isLoggedIn = () => !!getSession();

  const currentUser = () => getSession();

  const hasRole = (...roles) => {
    const s = getSession();
    return s && roles.includes(s.role);
  };

  /* ---------- Guard ---------- */
  const guard = (redirectTo = 'login.html') => {
    if (!isLoggedIn()) {
      window.location.href = redirectTo;
      return false;
    }
    return true;
  };

  const guardLogin = (redirectTo = 'index.html') => {
    if (isLoggedIn()) {
      window.location.href = redirectTo;
      return false;
    }
    return true;
  };

  /* ---------- Login / Logout ---------- */
  const login = (email, password) => {
    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) return { ok: false, message: '電子郵件或密碼錯誤，請重新輸入。' };
    const session = setSession(user);
    return { ok: true, user: session };
  };

  const logout = () => {
    clearSession();
    window.location.href = 'login.html';
  };

  /* ---------- Render Current User in Header ---------- */
  const renderUserInHeader = () => {
    const user = currentUser();
    if (!user) return;
    const nameEl = document.getElementById('header-user-name');
    const avatarEls = document.querySelectorAll('.current-user-avatar');
    const roleEls = document.querySelectorAll('.current-user-role');
    if (nameEl) nameEl.textContent = user.name;
    avatarEls.forEach(el => {
      el.textContent = Utils.initials(user.name);
      el.style.background = '#2563eb';
    });
    roleEls.forEach(el => el.textContent = user.title || user.role);
    // Sidebar user
    const sidebarName = document.getElementById('sidebar-user-name');
    const sidebarRole = document.getElementById('sidebar-user-role');
    const sidebarAvatar = document.getElementById('sidebar-user-avatar');
    if (sidebarName) sidebarName.textContent = user.name;
    if (sidebarRole) sidebarRole.textContent = user.title || '';
    if (sidebarAvatar) { sidebarAvatar.textContent = Utils.initials(user.name); }
  };

  /* ---------- Role-Based Access ---------- */
  const ROLE_LABELS = { admin: '管理員', pm: '專案經理', member: '成員', viewer: '觀覽者' };
  const getRoleLabel = (role) => ROLE_LABELS[role] || role;

  const canEdit = () => hasRole('admin', 'pm');
  const canAdmin = () => hasRole('admin');
  const canCreate = () => hasRole('admin', 'pm', 'member');

  /* ============================================================
     MOCK DATA STORE
     ============================================================ */

  /* ---------- Projects ---------- */
  const MOCK_PROJECTS = [
    { id: 1, code: 'PRJ-001', name: 'ERP 系統升級計畫', status: 'active',    priority: 'high',     pm: '陳雅婷', progress: 68, budget: 2800000, spent: 1904000, startDate: '2024-01-15', endDate: '2024-09-30', team: [1,2,3,4], tags: ['ERP','升級','SAP'], desc: '全面升級現有 ERP 系統，導入 SAP S/4HANA，提升企業資源規劃效率。' },
    { id: 2, code: 'PRJ-002', name: '資安強化專案',     status: 'active',    priority: 'critical', pm: '林志明', progress: 42, budget: 1500000, spent: 630000,  startDate: '2024-03-01', endDate: '2024-10-31', team: [1,3],   tags: ['資安','ISO27001'],    desc: '強化企業資訊安全防護機制，取得 ISO 27001 認證。' },
    { id: 3, code: 'PRJ-003', name: '雲端遷移計畫',     status: 'planning',  priority: 'medium',   pm: '陳雅婷', progress: 15, budget: 3200000, spent: 480000,  startDate: '2024-05-01', endDate: '2025-03-31', team: [2,3,5], tags: ['雲端','AWS','遷移'],  desc: '將現有地端基礎設施遷移至 AWS 雲端平台，降低維運成本。' },
    { id: 4, code: 'PRJ-004', name: '員工自助服務入口',  status: 'completed', priority: 'low',      pm: '王建國', progress: 100, budget: 800000, spent: 756000,  startDate: '2023-08-01', endDate: '2024-02-28', team: [3,4],   tags: ['HR','Portal','自助'], desc: '建置員工自助服務入口網站，整合人資、薪資、差勤功能。' },
    { id: 5, code: 'PRJ-005', name: 'BI 報表平台建置',  status: 'active',    priority: 'medium',   pm: '李美惠', progress: 55, budget: 1200000, spent: 660000,  startDate: '2024-02-15', endDate: '2024-08-31', team: [4,5],   tags: ['BI','Power BI','報表'], desc: '建置商業智慧報表平台，整合各部門數據，提供決策支援。' },
    { id: 6, code: 'PRJ-006', name: '網路基礎設施更新', status: 'on-hold',  priority: 'medium',   pm: '林志明', progress: 30, budget: 950000,  spent: 285000,  startDate: '2024-04-01', endDate: '2024-12-31', team: [1,3],   tags: ['網路','基礎設施'],   desc: '更新企業內部網路設備，提升網路速度與穩定性。' },
  ];

  /* ---------- Tasks ---------- */
  const MOCK_TASKS = [
    { id: 1, projectId: 1, code: 'TSK-001', title: '需求分析與文件撰寫',   status: 'completed', priority: 'high',   assignee: '陳雅婷', dueDate: '2024-02-28', progress: 100, estimatedHrs: 40,  actualHrs: 38,  tags: ['分析'] },
    { id: 2, projectId: 1, code: 'TSK-002', title: 'SAP 系統評估與選型',   status: 'completed', priority: 'high',   assignee: '林志明', dueDate: '2024-03-31', progress: 100, estimatedHrs: 60,  actualHrs: 65,  tags: ['SAP'] },
    { id: 3, projectId: 1, code: 'TSK-003', title: '資料遷移計畫制定',     status: 'in-progress', priority: 'critical', assignee: '王建國', dueDate: '2024-07-15', progress: 60, estimatedHrs: 80,  actualHrs: 48,  tags: ['遷移'] },
    { id: 4, projectId: 1, code: 'TSK-004', title: '系統整合測試 (SIT)',   status: 'pending',   priority: 'high',   assignee: '李美惠', dueDate: '2024-08-31', progress: 0,  estimatedHrs: 120, actualHrs: 0,   tags: ['測試'] },
    { id: 5, projectId: 1, code: 'TSK-005', title: '使用者驗收測試 (UAT)', status: 'pending',   priority: 'medium', assignee: '張大偉', dueDate: '2024-09-15', progress: 0,  estimatedHrs: 80,  actualHrs: 0,   tags: ['UAT'] },
    { id: 6, projectId: 2, code: 'TSK-006', title: '資安現況評估',         status: 'completed', priority: 'high',   assignee: '林志明', dueDate: '2024-03-31', progress: 100, estimatedHrs: 40, actualHrs: 42,  tags: ['評估'] },
    { id: 7, projectId: 2, code: 'TSK-007', title: '弱點掃描與修補',       status: 'in-progress', priority: 'critical', assignee: '王建國', dueDate: '2024-07-31', progress: 55, estimatedHrs: 100, actualHrs: 55, tags: ['資安'] },
    { id: 8, projectId: 3, code: 'TSK-008', title: '雲端架構設計',         status: 'in-progress', priority: 'high',   assignee: '陳雅婷', dueDate: '2024-07-31', progress: 40, estimatedHrs: 60,  actualHrs: 24,  tags: ['架構'] },
    { id: 9, projectId: 5, code: 'TSK-009', title: 'Power BI 報表開發',   status: 'in-progress', priority: 'medium', assignee: '李美惠', dueDate: '2024-07-31', progress: 70, estimatedHrs: 80,  actualHrs: 56,  tags: ['BI'] },
    { id: 10, projectId: 5, code: 'TSK-010', title: '資料倉儲設計',        status: 'completed', priority: 'high',   assignee: '張大偉', dueDate: '2024-05-31', progress: 100, estimatedHrs: 50, actualHrs: 52,  tags: ['資料'] },
  ];

  /* ---------- Milestones ---------- */
  const MOCK_MILESTONES = [
    { id: 1, projectId: 1, name: '需求確認完成',    dueDate: '2024-02-28', status: 'completed', owner: '陳雅婷', desc: '完成所有部門需求訪談與文件確認。' },
    { id: 2, projectId: 1, name: 'SAP 系統上線',   dueDate: '2024-09-30', status: 'pending',   owner: '林志明', desc: 'SAP S/4HANA 正式上線並切換生產環境。' },
    { id: 3, projectId: 1, name: 'SIT 測試通過',   dueDate: '2024-08-15', status: 'pending',   owner: '李美惠', desc: '系統整合測試全部通過，無嚴重缺陷。' },
    { id: 4, projectId: 2, name: 'ISO 27001 稽核', dueDate: '2024-10-01', status: 'pending',   owner: '林志明', desc: '完成外部稽核並取得初步認可。' },
    { id: 5, projectId: 3, name: 'PoC 驗證完成',   dueDate: '2024-07-31', status: 'in-progress', owner: '陳雅婷', desc: '完成雲端概念驗證，確認技術可行性。' },
    { id: 6, projectId: 5, name: '第一期報表上線', dueDate: '2024-06-30', status: 'completed', owner: '李美惠', desc: '財務、人資報表完成並上線。' },
  ];

  /* ---------- Issues ---------- */
  const MOCK_ISSUES = [
    { id: 1, code: 'ISS-001', projectId: 1, title: 'SAP 連線逾時問題',         type: 'bug',         status: 'open',     priority: 'critical', assignee: '王建國', reporter: '陳雅婷', created: '2024-06-01', updated: '2024-06-10', dueDate: '2024-06-15', sla: 4,  tags: ['SAP','連線'],   desc: '生產環境 SAP 系統每日高峰期出現連線逾時，影響使用者作業。' },
    { id: 2, code: 'ISS-002', projectId: 2, title: '防火牆規則衝突',           type: 'bug',         status: 'in-progress', priority: 'high',  assignee: '林志明', reporter: '王建國', created: '2024-06-03', updated: '2024-06-12', dueDate: '2024-06-20', sla: 8,  tags: ['防火牆','資安'], desc: '新增資安規則後導致部分內部服務無法存取。' },
    { id: 3, code: 'ISS-003', projectId: 1, title: '報表匯出功能異常',         type: 'bug',         status: 'resolved', priority: 'medium',  assignee: '李美惠', reporter: '張大偉', created: '2024-05-20', updated: '2024-06-05', dueDate: '2024-06-10', sla: 16, tags: ['報表'],         desc: '使用者反映 Excel 匯出格式不正確，欄位順序錯誤。' },
    { id: 4, code: 'ISS-004', projectId: 3, title: '新增批次刪除功能',         type: 'enhancement', status: 'open',     priority: 'medium',  assignee: '王建國', reporter: '陳雅婷', created: '2024-06-08', updated: '2024-06-08', dueDate: '2024-07-31', sla: 72, tags: ['功能'],         desc: '使用者需要批次刪除舊資料的功能以節省操作時間。' },
    { id: 5, code: 'ISS-005', projectId: 5, title: 'Power BI 嵌入效能問題',   type: 'bug',         status: 'open',     priority: 'high',    assignee: '李美惠', reporter: '張大偉', created: '2024-06-10', updated: '2024-06-11', dueDate: '2024-06-25', sla: 8,  tags: ['BI','效能'],    desc: '報表頁面嵌入後載入時間超過 30 秒，用戶體驗差。' },
    { id: 6, code: 'ISS-006', projectId: 1, title: '使用者權限設定說明文件',   type: 'task',        status: 'open',     priority: 'low',     assignee: '陳雅婷', reporter: '林志明', created: '2024-06-05', updated: '2024-06-05', dueDate: '2024-07-15', sla: 120, tags: ['文件'],        desc: '需撰寫 SAP 使用者權限設定的操作手冊供 IT 同仁參考。' },
    { id: 7, code: 'ISS-007', projectId: 2, title: '資安意識訓練平台需求',     type: 'enhancement', status: 'in-progress', priority: 'medium', assignee: '林志明', reporter: '陳雅婷', created: '2024-05-15', updated: '2024-06-09', dueDate: '2024-08-31', sla: 72, tags: ['訓練'],        desc: '需建置線上資安意識訓練平台，支援測驗與完訓追蹤。' },
    { id: 8, code: 'ISS-008', projectId: 5, title: '儀表板數據不一致問題',     type: 'bug',         status: 'resolved', priority: 'high',    assignee: '張大偉', reporter: '李美惠', created: '2024-06-01', updated: '2024-06-14', dueDate: '2024-06-14', sla: 8,  tags: ['BI','資料'],    desc: 'BI 儀表板與原始資料庫數據有落差，需排查 ETL 流程。' },
  ];

  /* ---------- Risks ---------- */
  const MOCK_RISKS = [
    { id: 1, projectId: 1, title: '關鍵資源離職風險',     probability: 4, impact: 5, status: 'open',     owner: '林志明', mitigation: '建立知識轉移機制，交叉訓練備援人員。',   contingency: '立即啟動招募流程，外部顧問支援。' },
    { id: 2, projectId: 1, title: 'SAP 導入時程延誤',     probability: 3, impact: 4, status: 'open',     owner: '陳雅婷', mitigation: '嚴格執行里程碑管控，每週確認進度。',     contingency: '申請額外預算，擴增顧問資源。' },
    { id: 3, projectId: 2, title: '資安事件發生風險',     probability: 2, impact: 5, status: 'mitigated', owner: '林志明', mitigation: '部署 WAF 與 SIEM，建立 SOC 監控機制。', contingency: '啟動資安事件應變計畫 (IRP)。' },
    { id: 4, projectId: 3, title: '雲端費用超支風險',     probability: 3, impact: 3, status: 'open',     owner: '陳雅婷', mitigation: '設定費用警戒值，定期審查資源使用。',     contingency: '暫停非關鍵工作負載，重新評估架構。' },
    { id: 5, projectId: 5, title: '資料品質問題',         probability: 4, impact: 4, status: 'open',     owner: '李美惠', mitigation: '建立資料治理流程，定期資料品質稽核。',   contingency: '人工校核關鍵資料，延後報表上線。' },
  ];

  /* ---------- Budget ---------- */
  const MOCK_BUDGET = [
    { id: 1, projectId: 1, category: '軟體授權', allocated: 1200000, spent: 980000, committed: 100000 },
    { id: 2, projectId: 1, category: '人力成本', allocated: 900000,  spent: 650000, committed: 120000 },
    { id: 3, projectId: 1, category: '顧問費用', allocated: 500000,  spent: 210000, committed: 80000  },
    { id: 4, projectId: 1, category: '硬體採購', allocated: 200000,  spent: 64000,  committed: 0      },
    { id: 5, projectId: 2, category: '軟體授權', allocated: 600000,  spent: 280000, committed: 50000  },
    { id: 6, projectId: 2, category: '人力成本', allocated: 600000,  spent: 230000, committed: 80000  },
    { id: 7, projectId: 2, category: '訓練費用', allocated: 300000,  spent: 120000, committed: 0      },
  ];

  /* ---------- Changes ---------- */
  const MOCK_CHANGES = [
    { id: 1, code: 'CR-001', projectId: 1, title: '新增財務模組整合需求',    status: 'approved',  priority: 'high',   requester: '陳雅婷', reviewer: '林志明', submitted: '2024-04-15', approved: '2024-04-22', impact: '增加 3 週工期，預算增加 NT$280,000', desc: '財務部門要求新增與現有財務系統的 API 整合，以實現自動對帳功能。' },
    { id: 2, code: 'CR-002', projectId: 1, title: '調整報表格式需求',        status: 'pending',   priority: 'medium', requester: '張大偉', reviewer: '陳雅婷', submitted: '2024-06-01', approved: null,          impact: '增加 1 週工期', desc: '管理層要求調整月報格式，加入趨勢分析圖表。' },
    { id: 3, code: 'CR-003', projectId: 2, title: '擴大資安稽核範圍',        status: 'approved',  priority: 'critical', requester: '林志明', reviewer: '林志明', submitted: '2024-05-10', approved: '2024-05-14', impact: '增加 4 週工期，預算增加 NT$150,000', desc: '依據最新法規要求，擴大 ISO 27001 稽核範圍至子公司。' },
    { id: 4, code: 'CR-004', projectId: 3, title: '調整雲端供應商選擇',      status: 'rejected',  priority: 'high',   requester: '王建國', reviewer: '陳雅婷', submitted: '2024-05-20', approved: '2024-05-28', impact: '無影響（未通過）', desc: '建議改用 Azure 取代 AWS，理由為企業現有 Microsoft 合約折扣。' },
    { id: 5, code: 'CR-005', projectId: 5, title: '新增即時資料更新功能',    status: 'pending',   priority: 'medium', requester: '李美惠', reviewer: '陳雅婷', submitted: '2024-06-10', approved: null,          impact: '增加 2 週工期，預算增加 NT$80,000', desc: '要求報表資料從每日更新改為即時串流更新。' },
  ];

  /* ---------- Team Members ---------- */
  const MOCK_MEMBERS = [
    { id: 1, name: '林志明', email: 'admin@projectpilot.tw', role: 'admin',  title: 'IT 部門主管',  dept: 'IT',   phone: '02-2345-6789', status: 'active', skills: ['管理','架構','資安'], projects: [1,2,3,6] },
    { id: 2, name: '陳雅婷', email: 'pm@projectpilot.tw',    role: 'pm',     title: '專案經理',     dept: 'PMO',  phone: '02-2345-6790', status: 'active', skills: ['專案管理','溝通','風險'], projects: [1,3,5] },
    { id: 3, name: '王建國', email: 'dev@projectpilot.tw',   role: 'member', title: '資深工程師',   dept: 'Dev',  phone: '02-2345-6791', status: 'active', skills: ['Java','Python','SAP'], projects: [1,2,3,6] },
    { id: 4, name: '李美惠', email: 'qa@projectpilot.tw',    role: 'member', title: 'QA 工程師',    dept: 'QA',   phone: '02-2345-6792', status: 'active', skills: ['測試','Selenium','API'], projects: [1,5] },
    { id: 5, name: '張大偉', email: 'analyst@projectpilot.tw', role: 'viewer', title: '業務分析師', dept: 'BA',   phone: '02-2345-6793', status: 'active', skills: ['分析','Power BI','SQL'], projects: [3,5] },
  ];

  /* ---------- Activity Log ---------- */
  const MOCK_ACTIVITIES = [
    { id: 1, user: '陳雅婷', action: '更新了任務狀態',  target: 'TSK-003 資料遷移計畫制定',   time: '2024-06-14T10:32:00', type: 'task' },
    { id: 2, user: '王建國', action: '新增了問題',      target: 'ISS-007 資安意識訓練平台需求', time: '2024-06-14T09:15:00', type: 'issue' },
    { id: 3, user: '林志明', action: '核准了變更請求',  target: 'CR-001 新增財務模組整合需求',  time: '2024-06-13T16:20:00', type: 'change' },
    { id: 4, user: '李美惠', action: '完成了里程碑',    target: 'M-006 第一期報表上線',         time: '2024-06-12T14:00:00', type: 'milestone' },
    { id: 5, user: '張大偉', action: '上傳了文件',      target: 'BI 平台使用者手冊 v1.2',       time: '2024-06-12T11:30:00', type: 'document' },
    { id: 6, user: '王建國', action: '解決了問題',      target: 'ISS-008 儀表板數據不一致問題', time: '2024-06-11T17:45:00', type: 'issue' },
    { id: 7, user: '陳雅婷', action: '新增了風險',      target: '雲端費用超支風險',             time: '2024-06-10T14:22:00', type: 'risk' },
    { id: 8, user: '林志明', action: '開始了專案',      target: 'PRJ-002 資安強化專案',         time: '2024-06-10T09:00:00', type: 'project' },
  ];

  /* ---------- Notifications ---------- */
  const MOCK_NOTIFICATIONS = [
    { id: 1, type: 'warning', title: 'PRJ-001 里程碑即將到期',       message: 'SIT 測試通過 里程碑將於 8 天後到期',  time: '2024-06-14T08:00:00', read: false },
    { id: 2, type: 'danger',  title: 'ISS-001 緊急問題待處理',       message: 'SAP 連線逾時問題已超過 SLA 要求',     time: '2024-06-14T07:30:00', read: false },
    { id: 3, type: 'info',    title: 'CR-002 變更請求待審核',        message: '調整報表格式需求 等候您審核',         time: '2024-06-13T16:00:00', read: false },
    { id: 4, type: 'success', title: 'PRJ-004 員工入口成功上線',     message: '專案已於 2/28 正式完成',              time: '2024-06-13T14:00:00', read: true  },
    { id: 5, type: 'info',    title: '每週專案狀態報告已產生',       message: '本週報告已備妥，請至報表頁面查看',    time: '2024-06-13T09:00:00', read: true  },
  ];

  /* ---------- Data Access API ---------- */
  const data = {
    projects:      () => MOCK_PROJECTS,
    project:       (id) => MOCK_PROJECTS.find(p => p.id === Number(id)),
    tasks:         (projectId) => projectId ? MOCK_TASKS.filter(t => t.projectId === Number(projectId)) : MOCK_TASKS,
    task:          (id) => MOCK_TASKS.find(t => t.id === Number(id)),
    milestones:    (projectId) => projectId ? MOCK_MILESTONES.filter(m => m.projectId === Number(projectId)) : MOCK_MILESTONES,
    issues:        (projectId) => projectId ? MOCK_ISSUES.filter(i => i.projectId === Number(projectId)) : MOCK_ISSUES,
    issue:         (id) => MOCK_ISSUES.find(i => i.id === Number(id)),
    risks:         (projectId) => projectId ? MOCK_RISKS.filter(r => r.projectId === Number(projectId)) : MOCK_RISKS,
    budget:        (projectId) => projectId ? MOCK_BUDGET.filter(b => b.projectId === Number(projectId)) : MOCK_BUDGET,
    changes:       (projectId) => projectId ? MOCK_CHANGES.filter(c => c.projectId === Number(projectId)) : MOCK_CHANGES,
    members:       () => MOCK_MEMBERS,
    member:        (id) => MOCK_MEMBERS.find(m => m.id === Number(id)),
    activities:    () => MOCK_ACTIVITIES,
    notifications: () => MOCK_NOTIFICATIONS,
    unreadCount:   () => MOCK_NOTIFICATIONS.filter(n => !n.read).length,
  };

  /* ---------- Init ---------- */
  const init = () => {
    // Render user info in header/sidebar if present
    document.addEventListener('DOMContentLoaded', () => {
      renderUserInHeader();
      // Logout button
      const logoutBtns = document.querySelectorAll('[data-action="logout"]');
      logoutBtns.forEach(btn => btn.addEventListener('click', (e) => {
        e.preventDefault();
        Utils.confirm('確定要登出系統嗎？', logout, { title: '登出確認', confirmText: '登出', type: 'danger' });
      }));
      // Notification badge
      const badge = document.querySelector('.notif-badge');
      if (badge) badge.textContent = data.unreadCount();
    });
  };

  init();

  /* ---------- Public API ---------- */
  return {
    // Auth
    login, logout, isLoggedIn, currentUser, guard, guardLogin,
    hasRole, canEdit, canAdmin, canCreate,
    getSession, getRoleLabel,
    // Data
    data,
    // UI
    renderUserInHeader,
  };
})();

window.Auth = Auth;
