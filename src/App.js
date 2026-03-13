import React from "react";
import { useState, useEffect } from "react";

const initialItems = [
  { id: 1, code: "ITM-001", name: "ボールペン（黒）", category: "文具", quantity: 150, unit: "本", minStock: 50, location: "A-1-1" },
  { id: 2, code: "ITM-002", name: "コピー用紙 A4", category: "紙類", quantity: 30, unit: "箱", minStock: 10, location: "B-2-3" },
  { id: 3, code: "ITM-003", name: "ノートPC充電器", category: "電子機器", quantity: 8, unit: "個", minStock: 3, location: "C-1-2" },
  { id: 4, code: "ITM-004", name: "クリアファイル", category: "文具", quantity: 200, unit: "枚", minStock: 100, location: "A-1-2" },
  { id: 5, code: "ITM-005", name: "プロジェクター", category: "電子機器", quantity: 2, unit: "台", minStock: 1, location: "D-1-1" },
];

const CATEGORIES = ["すべて", "文具", "紙類", "電子機器", "備品", "消耗品"];

export default function App() {
  const [items, setItems] = useState(initialItems);
  const [view, setView] = useState("list"); // list | detail | addItem | transaction | history
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("すべて");
  const [transactionType, setTransactionType] = useState("in"); // in | out
  const [transactionQty, setTransactionQty] = useState("");
  const [transactionNote, setTransactionNote] = useState("");
  const [history, setHistory] = useState([]);
  const [newItem, setNewItem] = useState({ code: "", name: "", category: "文具", quantity: 0, unit: "個", minStock: 0, location: "" });
  const [toast, setToast] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const filteredItems = items.filter(item => {
    const matchSearch = item.name.includes(searchQuery) || item.code.includes(searchQuery);
    const matchCat = selectedCategory === "すべて" || item.category === selectedCategory;
    return matchSearch && matchCat;
  });

  const lowStockCount = items.filter(i => i.quantity <= i.minStock).length;

  const handleTransaction = () => {
    const qty = parseInt(transactionQty);
    if (!qty || qty <= 0) return showToast("数量を正しく入力してください", "error");
    if (transactionType === "out" && qty > selectedItem.quantity) return showToast("在庫が不足しています", "error");
    const updated = items.map(i => i.id === selectedItem.id
      ? { ...i, quantity: transactionType === "in" ? i.quantity + qty : i.quantity - qty }
      : i
    );
    setItems(updated);
    const record = {
      id: Date.now(), itemId: selectedItem.id, itemName: selectedItem.name,
      type: transactionType, quantity: qty, note: transactionNote,
      date: new Date().toLocaleString("ja-JP")
    };
    setHistory(prev => [record, ...prev]);
    setSelectedItem(updated.find(i => i.id === selectedItem.id));
    setTransactionQty(""); setTransactionNote("");
    showToast(transactionType === "in" ? "入庫が完了しました ✓" : "出庫が完了しました ✓");
    setView("detail");
  };

  const handleAddItem = () => {
    if (!newItem.code || !newItem.name || !newItem.location) return showToast("必須項目を入力してください", "error");
    if (items.find(i => i.code === newItem.code)) return showToast("品番が重複しています", "error");
    const item = { ...newItem, id: Date.now(), quantity: parseInt(newItem.quantity) || 0, minStock: parseInt(newItem.minStock) || 0 };
    setItems(prev => [...prev, item]);
    setNewItem({ code: "", name: "", category: "文具", quantity: 0, unit: "個", minStock: 0, location: "" });
    showToast("品目を追加しました ✓");
    setView("list");
  };

  const handleDelete = (id) => {
    setItems(prev => prev.filter(i => i.id !== id));
    setDeleteConfirm(null);
    showToast("品目を削除しました");
    setView("list");
  };

  const itemHistory = selectedItem ? history.filter(h => h.itemId === selectedItem.id) : [];

  const styles = {
    app: { fontFamily: "'Noto Sans JP', sans-serif", background: "#0f1117", minHeight: "100vh", maxWidth: 430, margin: "0 auto", color: "#e8eaf0", position: "relative", overflow: "hidden" },
    header: { background: "linear-gradient(135deg, #1a1f2e 0%, #161b29 100%)", padding: "16px 20px 12px", borderBottom: "1px solid #2a3040", position: "sticky", top: 0, zIndex: 10 },
    headerTop: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 },
    headerTitle: { fontSize: 18, fontWeight: 700, color: "#e8eaf0", letterSpacing: "0.02em" },
    badge: { background: "#ff4757", color: "#fff", borderRadius: 10, padding: "2px 8px", fontSize: 11, fontWeight: 700 },
    searchBar: { background: "#1e2436", border: "1px solid #2d3547", borderRadius: 10, padding: "8px 14px", color: "#e8eaf0", fontSize: 14, width: "100%", outline: "none", marginTop: 10 },
    catScroll: { display: "flex", gap: 8, overflowX: "auto", padding: "10px 20px", scrollbarWidth: "none", background: "#0f1117" },
    catChip: (active) => ({ background: active ? "#3d7eff" : "#1e2436", color: active ? "#fff" : "#8892a4", border: `1px solid ${active ? "#3d7eff" : "#2d3547"}`, borderRadius: 20, padding: "5px 14px", fontSize: 12, fontWeight: active ? 700 : 400, whiteSpace: "nowrap", cursor: "pointer", transition: "all 0.2s" }),
    list: { padding: "0 16px 100px" },
    card: (low) => ({ background: "#1a1f2e", border: `1px solid ${low ? "#ff475720" : "#2a3040"}`, borderLeft: `3px solid ${low ? "#ff4757" : "#3d7eff"}`, borderRadius: 12, padding: "14px 16px", marginBottom: 10, cursor: "pointer", transition: "all 0.15s" }),
    cardHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 },
    itemName: { fontSize: 15, fontWeight: 600, color: "#e8eaf0" },
    itemCode: { fontSize: 11, color: "#5a6478", marginTop: 2 },
    quantityBadge: (low) => ({ background: low ? "#ff475715" : "#3d7eff15", color: low ? "#ff4757" : "#3d7eff", border: `1px solid ${low ? "#ff475730" : "#3d7eff30"}`, borderRadius: 8, padding: "4px 10px", fontSize: 13, fontWeight: 700 }),
    cardMeta: { display: "flex", gap: 12, alignItems: "center", marginTop: 6 },
    metaTag: { background: "#252b3b", color: "#8892a4", borderRadius: 6, padding: "2px 8px", fontSize: 11 },
    fab: { position: "fixed", bottom: 80, right: 20, width: 52, height: 52, borderRadius: 16, background: "linear-gradient(135deg, #3d7eff, #2563eb)", border: "none", color: "#fff", fontSize: 24, cursor: "pointer", boxShadow: "0 4px 20px #3d7eff40", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 20 },
    tabBar: { position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, background: "#161b29", borderTop: "1px solid #2a3040", display: "flex", padding: "8px 0 12px", zIndex: 30 },
    tab: (active) => ({ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, cursor: "pointer", color: active ? "#3d7eff" : "#4a5568", fontSize: 10, fontWeight: active ? 700 : 400 }),
    // Detail view
    detailHeader: { background: "linear-gradient(135deg, #1a1f2e, #161b29)", padding: "16px 20px", borderBottom: "1px solid #2a3040", display: "flex", alignItems: "center", gap: 12 },
    backBtn: { background: "#252b3b", border: "none", color: "#8892a4", width: 36, height: 36, borderRadius: 10, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 },
    detailBody: { padding: "20px 16px 100px" },
    infoCard: { background: "#1a1f2e", border: "1px solid #2a3040", borderRadius: 14, padding: 16, marginBottom: 14 },
    infoRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #252b3b" },
    infoLabel: { fontSize: 13, color: "#5a6478" },
    infoValue: { fontSize: 13, color: "#e8eaf0", fontWeight: 500 },
    bigQty: { textAlign: "center", padding: "20px 0", borderBottom: "1px solid #252b3b", marginBottom: 8 },
    bigNum: (low) => ({ fontSize: 48, fontWeight: 800, color: low ? "#ff4757" : "#3d7eff", lineHeight: 1 }),
    btnRow: { display: "flex", gap: 10, marginTop: 16 },
    btnIn: { flex: 1, background: "linear-gradient(135deg, #00c851, #00a63e)", border: "none", color: "#fff", borderRadius: 12, padding: "13px 0", fontSize: 15, fontWeight: 700, cursor: "pointer" },
    btnOut: { flex: 1, background: "linear-gradient(135deg, #ff4757, #cc0022)", border: "none", color: "#fff", borderRadius: 12, padding: "13px 0", fontSize: 15, fontWeight: 700, cursor: "pointer" },
    btnDelete: { background: "#1e2436", border: "1px solid #ff475740", color: "#ff4757", borderRadius: 12, padding: "13px 20px", fontSize: 15, fontWeight: 700, cursor: "pointer" },
    // Transaction view
    txCard: { background: "#1a1f2e", border: "1px solid #2a3040", borderRadius: 14, padding: 20, margin: "16px" },
    txTitle: (type) => ({ fontSize: 18, fontWeight: 700, color: type === "in" ? "#00c851" : "#ff4757", marginBottom: 16 }),
    input: { background: "#252b3b", border: "1px solid #2d3547", borderRadius: 10, padding: "12px 14px", color: "#e8eaf0", fontSize: 15, width: "100%", outline: "none", boxSizing: "border-box" },
    label: { fontSize: 12, color: "#5a6478", marginBottom: 6, display: "block", marginTop: 14 },
    btnPrimary: (type) => ({ width: "100%", background: type === "in" ? "linear-gradient(135deg, #00c851, #00a63e)" : "linear-gradient(135deg, #ff4757, #cc0022)", border: "none", color: "#fff", borderRadius: 12, padding: "15px 0", fontSize: 16, fontWeight: 700, cursor: "pointer", marginTop: 20 }),
    // Add item
    addCard: { background: "#1a1f2e", border: "1px solid #2a3040", borderRadius: 14, padding: 20, margin: "16px" },
    select: { background: "#252b3b", border: "1px solid #2d3547", borderRadius: 10, padding: "12px 14px", color: "#e8eaf0", fontSize: 15, width: "100%", outline: "none" },
    // History
    histCard: { background: "#1a1f2e", border: "1px solid #2a3040", borderRadius: 10, padding: "12px 14px", marginBottom: 8 },
    histType: (type) => ({ color: type === "in" ? "#00c851" : "#ff4757", fontWeight: 700, fontSize: 13 }),
    // Toast
    toast: (type) => ({ position: "fixed", top: 60, left: "50%", transform: "translateX(-50%)", background: type === "error" ? "#ff4757" : "#00c851", color: "#fff", padding: "10px 24px", borderRadius: 30, fontSize: 14, fontWeight: 600, zIndex: 100, whiteSpace: "nowrap", boxShadow: "0 4px 20px #00000060" }),
    // Overlay
    overlay: { position: "fixed", inset: 0, background: "#000000a0", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center" },
    confirmBox: { background: "#1a1f2e", border: "1px solid #2a3040", borderRadius: 16, padding: 24, margin: 20, maxWidth: 340 },
    sectionTitle: { fontSize: 13, color: "#5a6478", fontWeight: 700, letterSpacing: "0.1em", marginBottom: 10, marginTop: 4 },
    emptyState: { textAlign: "center", padding: "60px 20px", color: "#4a5568" },
  };

  const renderListView = () => (
    <>
      <div style={styles.header}>
        <div style={styles.headerTop}>
          <div>
            <div style={styles.headerTitle}>📦 倉庫管理システム</div>
            <div style={{ fontSize: 11, color: "#5a6478", marginTop: 2 }}>{items.length}品目 登録中</div>
          </div>
          {lowStockCount > 0 && <div style={styles.badge}>⚠ {lowStockCount}件 要補充</div>}
        </div>
        <input style={styles.searchBar} placeholder="🔍 品名・品番で検索..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
      </div>
      <div style={styles.catScroll}>
        {CATEGORIES.map(c => <div key={c} style={styles.catChip(selectedCategory === c)} onClick={() => setSelectedCategory(c)}>{c}</div>)}
      </div>
      <div style={styles.list}>
        {filteredItems.length === 0 ? (
          <div style={styles.emptyState}><div style={{ fontSize: 40 }}>📭</div><div>品目が見つかりません</div></div>
        ) : filteredItems.map(item => {
          const low = item.quantity <= item.minStock;
          return (
            <div key={item.id} style={styles.card(low)} onClick={() => { setSelectedItem(item); setView("detail"); }}>
              <div style={styles.cardHeader}>
                <div>
                  <div style={styles.itemName}>{item.name}</div>
                  <div style={styles.itemCode}>{item.code}</div>
                </div>
                <div style={styles.quantityBadge(low)}>{item.quantity} {item.unit}</div>
              </div>
              <div style={styles.cardMeta}>
                <div style={styles.metaTag}>{item.category}</div>
                <div style={styles.metaTag}>📍 {item.location}</div>
                {low && <div style={{ ...styles.metaTag, color: "#ff4757", background: "#ff475715" }}>⚠ 在庫少</div>}
              </div>
            </div>
          );
        })}
      </div>
      <button style={styles.fab} onClick={() => setView("addItem")}>＋</button>
    </>
  );

  const renderDetailView = () => {
    const item = selectedItem;
    const low = item.quantity <= item.minStock;
    return (
      <>
        <div style={styles.detailHeader}>
          <button style={styles.backBtn} onClick={() => setView("list")}>←</button>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>{item.name}</div>
            <div style={{ fontSize: 11, color: "#5a6478" }}>{item.code}</div>
          </div>
        </div>
        <div style={styles.detailBody}>
          <div style={styles.infoCard}>
            <div style={styles.bigQty}>
              <div style={{ fontSize: 12, color: "#5a6478", marginBottom: 4 }}>現在庫数</div>
              <div style={styles.bigNum(low)}>{item.quantity}</div>
              <div style={{ fontSize: 14, color: "#5a6478", marginTop: 4 }}>{item.unit}</div>
              {low && <div style={{ marginTop: 8, fontSize: 12, color: "#ff4757", background: "#ff475715", borderRadius: 8, padding: "4px 12px", display: "inline-block" }}>⚠ 最低在庫数（{item.minStock}{item.unit}）を下回っています</div>}
            </div>
            {[["品番", item.code], ["カテゴリ", item.category], ["保管場所", item.location], ["最低在庫数", `${item.minStock} ${item.unit}`]].map(([l, v]) => (
              <div key={l} style={styles.infoRow}><span style={styles.infoLabel}>{l}</span><span style={styles.infoValue}>{v}</span></div>
            ))}
          </div>
          <div style={styles.btnRow}>
            <button style={styles.btnIn} onClick={() => { setTransactionType("in"); setView("transaction"); }}>＋ 入庫</button>
            <button style={styles.btnOut} onClick={() => { setTransactionType("out"); setView("transaction"); }}>－ 出庫</button>
          </div>
          {itemHistory.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <div style={styles.sectionTitle}>入出庫履歴</div>
              {itemHistory.map(h => (
                <div key={h.id} style={styles.histCard}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={styles.histType(h.type)}>{h.type === "in" ? "▲ 入庫" : "▼ 出庫"} {h.quantity}{item.unit}</span>
                    <span style={{ fontSize: 11, color: "#5a6478" }}>{h.date}</span>
                  </div>
                  {h.note && <div style={{ fontSize: 12, color: "#8892a4", marginTop: 4 }}>{h.note}</div>}
                </div>
              ))}
            </div>
          )}
          <div style={{ marginTop: 16 }}>
            <button style={styles.btnDelete} onClick={() => setDeleteConfirm(item.id)}>🗑 品目を削除</button>
          </div>
        </div>
      </>
    );
  };

  const renderTransactionView = () => (
    <>
      <div style={styles.detailHeader}>
        <button style={styles.backBtn} onClick={() => setView("detail")}>←</button>
        <div style={{ fontSize: 15, fontWeight: 700, color: transactionType === "in" ? "#00c851" : "#ff4757" }}>
          {transactionType === "in" ? "▲ 入庫処理" : "▼ 出庫処理"}
        </div>
      </div>
      <div style={styles.txCard}>
        <div style={{ fontSize: 14, color: "#8892a4", marginBottom: 16, padding: "10px 14px", background: "#252b3b", borderRadius: 10 }}>
          {selectedItem?.name}<span style={{ color: "#5a6478" }}> / 現在庫: </span>{selectedItem?.quantity}{selectedItem?.unit}
        </div>
        <label style={styles.label}>数量 *</label>
        <input style={styles.input} type="number" placeholder="数量を入力" value={transactionQty} onChange={e => setTransactionQty(e.target.value)} />
        <label style={styles.label}>備考</label>
        <input style={styles.input} placeholder="担当者名・理由など（任意）" value={transactionNote} onChange={e => setTransactionNote(e.target.value)} />
        <button style={styles.btnPrimary(transactionType)} onClick={handleTransaction}>
          {transactionType === "in" ? "入庫を確定する" : "出庫を確定する"}
        </button>
      </div>
    </>
  );

  const renderAddItemView = () => (
    <>
      <div style={styles.detailHeader}>
        <button style={styles.backBtn} onClick={() => setView("list")}>←</button>
        <div style={{ fontSize: 15, fontWeight: 700 }}>＋ 新規品目追加</div>
      </div>
      <div style={styles.addCard}>
        {[["品番 *", "code", "ITM-006"], ["品名 *", "name", "例：ホチキス"], ["単位", "unit", "個"], ["初期在庫数", "quantity", "0"], ["最低在庫数", "minStock", "0"], ["保管場所 *", "location", "例：A-1-3"]].map(([label, key, ph]) => (
          <div key={key}>
            <label style={styles.label}>{label}</label>
            <input style={styles.input} placeholder={ph} value={newItem[key]} onChange={e => setNewItem(prev => ({ ...prev, [key]: e.target.value }))} type={["quantity", "minStock"].includes(key) ? "number" : "text"} />
          </div>
        ))}
        <label style={styles.label}>カテゴリ</label>
        <select style={styles.select} value={newItem.category} onChange={e => setNewItem(prev => ({ ...prev, category: e.target.value }))}>
          {CATEGORIES.filter(c => c !== "すべて").map(c => <option key={c}>{c}</option>)}
        </select>
        <button style={{ ...styles.btnPrimary("in"), marginTop: 24 }} onClick={handleAddItem}>品目を追加する</button>
      </div>
    </>
  );

  const renderHistoryView = () => (
    <>
      <div style={styles.header}>
        <div style={styles.headerTop}>
          <div style={styles.headerTitle}>📋 入出庫履歴</div>
          <div style={{ fontSize: 11, color: "#5a6478" }}>{history.length}件</div>
        </div>
      </div>
      <div style={{ padding: "16px 16px 100px" }}>
        {history.length === 0 ? (
          <div style={styles.emptyState}><div style={{ fontSize: 40 }}>📋</div><div style={{ marginTop: 8 }}>履歴がありません</div></div>
        ) : history.map(h => (
          <div key={h.id} style={styles.histCard}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={styles.histType(h.type)}>{h.type === "in" ? "▲ 入庫" : "▼ 出庫"}</span>
              <span style={{ fontSize: 11, color: "#5a6478" }}>{h.date}</span>
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#e8eaf0" }}>{h.itemName}</div>
            <div style={{ fontSize: 13, color: "#8892a4", marginTop: 2 }}>{h.quantity} 点 {h.note && `/ ${h.note}`}</div>
          </div>
        ))}
      </div>
    </>
  );

  const renderDashboard = () => {
    const totalItems = items.length;
    const lowStock = items.filter(i => i.quantity <= i.minStock);
    const totalTx = history.length;
    const catCounts = items.reduce((acc, i) => { acc[i.category] = (acc[i.category] || 0) + 1; return acc; }, {});
    return (
      <>
        <div style={styles.header}>
          <div style={styles.headerTop}><div style={styles.headerTitle}>📊 ダッシュボード</div></div>
        </div>
        <div style={{ padding: "16px 16px 100px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
            {[["登録品目", totalItems, "🗂", "#3d7eff"], ["要補充", lowStock.length, "⚠", "#ff4757"], ["総取引数", totalTx, "🔄", "#00c851"], ["カテゴリ", Object.keys(catCounts).length, "🏷", "#f59e0b"]].map(([l, v, ic, c]) => (
              <div key={l} style={{ background: "#1a1f2e", border: `1px solid ${c}20`, borderRadius: 14, padding: "16px 14px" }}>
                <div style={{ fontSize: 24 }}>{ic}</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: c, lineHeight: 1.2 }}>{v}</div>
                <div style={{ fontSize: 12, color: "#5a6478", marginTop: 2 }}>{l}</div>
              </div>
            ))}
          </div>
          {lowStock.length > 0 && (
            <div>
              <div style={styles.sectionTitle}>⚠ 在庫補充が必要な品目</div>
              {lowStock.map(item => (
                <div key={item.id} style={{ ...styles.histCard, borderLeft: "3px solid #ff4757", cursor: "pointer" }} onClick={() => { setSelectedItem(item); setView("detail"); }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{item.name}</div>
                      <div style={{ fontSize: 12, color: "#5a6478" }}>{item.code}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ color: "#ff4757", fontWeight: 700 }}>{item.quantity}{item.unit}</div>
                      <div style={{ fontSize: 11, color: "#5a6478" }}>最低: {item.minStock}{item.unit}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </>
    );
  };

  const [tabView, setTabView] = useState("list"); // list | dashboard | history
  const isInSubView = ["detail", "transaction", "addItem"].includes(view);

  return (
    <div style={styles.app}>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      {toast && <div style={styles.toast(toast.type)}>{toast.msg}</div>}
      {deleteConfirm && (
        <div style={styles.overlay} onClick={() => setDeleteConfirm(null)}>
          <div style={styles.confirmBox} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>品目を削除しますか？</div>
            <div style={{ fontSize: 13, color: "#8892a4", marginBottom: 20 }}>この操作は元に戻せません。</div>
            <div style={{ display: "flex", gap: 10 }}>
              <button style={{ flex: 1, background: "#252b3b", border: "1px solid #2d3547", color: "#8892a4", borderRadius: 10, padding: "12px 0", fontSize: 14, cursor: "pointer" }} onClick={() => setDeleteConfirm(null)}>キャンセル</button>
              <button style={{ flex: 1, background: "#ff4757", border: "none", color: "#fff", borderRadius: 10, padding: "12px 0", fontSize: 14, fontWeight: 700, cursor: "pointer" }} onClick={() => handleDelete(deleteConfirm)}>削除する</button>
            </div>
          </div>
        </div>
      )}
      <div style={{ paddingBottom: 64 }}>
        {view === "list" && tabView === "list" && renderListView()}
        {view === "list" && tabView === "dashboard" && renderDashboard()}
        {view === "list" && tabView === "history" && renderHistoryView()}
        {view === "detail" && renderDetailView()}
        {view === "transaction" && renderTransactionView()}
        {view === "addItem" && renderAddItemView()}
      </div>
      {!isInSubView && (
        <div style={styles.tabBar}>
          {[["list", "🏠", "在庫一覧"], ["dashboard", "📊", "概要"], ["history", "📋", "履歴"]].map(([t, icon, label]) => (
            <div key={t} style={styles.tab(tabView === t)} onClick={() => { setTabView(t); setView("list"); }}>
              <span style={{ fontSize: 20 }}>{icon}</span>
              <span>{label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}