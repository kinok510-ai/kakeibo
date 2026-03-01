import { useState, useEffect, useMemo } from "react";

const CATEGORIES_INCOME = ["給与", "副業", "ボーナス", "投資", "その他収入"];
const CATEGORIES_EXPENSE = ["食費", "住居費", "交通費", "光熱費", "娯楽費", "医療費", "衣服費", "通信費", "教育費", "その他"];

const STORAGE_KEY = "kakeibo-records-v2";

function generateSampleData() {
  const data = [];
  let id = 1;
  const months = ["01","02","03","04","05","06","07","08","09","10","11","12"];

  const fukugyoAmounts = [0,15000,0,20000,0,18000,0,22000,0,12000,0,25000];
  const fukugyoMemos = ["","ライティング報酬","","デザイン案件","","ライティング","","デザイン案件","","ライティング","","年末プロジェクト"];
  const investAmounts = [8000,0,12000,0,5000,15000,0,8000,20000,0,10000,18000];
  const investMemos = ["配当金","","投信売却","","配当金","投信売却","","配当金","投信売却","","配当金","年末決算"];
  const knetAmounts = [14000,12000,9000,7000,6000,11000,15000,16000,9000,7000,11000,15000];
  const knetMemos = ["電気・ガス・水道","電気・ガス","電気・ガス","電気・ガス","電気","電気・エアコン","電気・エアコン","電気・エアコン","電気・ガス","電気・ガス","電気・ガス・水道","電気・ガス"];
  const foodA = [22000,19000,23000,21000,20000,22000,24000,22000,20000,19000,21000,28000];
  const foodB = [20000,19000,22000,20000,19000,21000,23000,22000,20000,19000,21000,24000];
  const transAmounts = [12000,11000,13000,14000,12000,11000,10000,13000,12000,11000,13000,15000];
  const leisAmounts = [8000,15000,22000,18000,35000,12000,45000,28000,18000,9000,20000,38000];
  const leisMemos = ["映画・本","バレンタインデー","花見・旅行","GW旅行費用","レジャー","映画・趣味","夏旅行","花火・海","旅行","ハロウィン","紅葉旅行","クリスマス・年末"];
  const clotheExpenses = [0,0,25000,0,18000,0,15000,0,12000,22000,0,30000];
  const clotheMemos = ["","","春物購入","","夏物購入","","夏セール","","秋物","秋冬購入","","冬物・プレゼント"];
  const medicalExpenses = [5500,0,3000,0,8000,0,2500,0,4000,0,6000,0];
  const medicalMemos = ["風邪・薬","","歯科検診","","健康診断","","薬局","","歯科","","インフル予防接種",""];
  const educationExpenses = [0,0,12000,0,0,8000,0,0,15000,0,0,10000];
  const educationMemos = ["","","資格参考書","","","オンライン講座","","","資格試験受験料","","","技術書"];

  months.forEach((m, i) => {
    const p = `2025-${m}`;
    data.push({ id: String(id++), type: "income", date: `${p}-25`, amount: 320000, category: "給与", memo: `${parseInt(m)}月給与` });
    if (m === "06") data.push({ id: String(id++), type: "income", date: `${p}-28`, amount: 480000, category: "ボーナス", memo: "夏季ボーナス" });
    if (m === "12") data.push({ id: String(id++), type: "income", date: `${p}-28`, amount: 520000, category: "ボーナス", memo: "冬季ボーナス" });
    if (fukugyoAmounts[i] > 0) data.push({ id: String(id++), type: "income", date: `${p}-20`, amount: fukugyoAmounts[i], category: "副業", memo: fukugyoMemos[i] });
    if (investAmounts[i] > 0) data.push({ id: String(id++), type: "income", date: `${p}-15`, amount: investAmounts[i], category: "投資", memo: investMemos[i] });
    data.push({ id: String(id++), type: "expense", date: `${p}-01`, amount: 85000, category: "住居費", memo: "家賃" });
    data.push({ id: String(id++), type: "expense", date: `${p}-05`, amount: 8500, category: "通信費", memo: "スマホ・ネット" });
    data.push({ id: String(id++), type: "expense", date: `${p}-10`, amount: knetAmounts[i], category: "光熱費", memo: knetMemos[i] });
    data.push({ id: String(id++), type: "expense", date: `${p}-15`, amount: foodA[i], category: "食費", memo: "食材・外食" });
    data.push({ id: String(id++), type: "expense", date: `${p}-28`, amount: foodB[i], category: "食費", memo: "食材・コンビニ" });
    data.push({ id: String(id++), type: "expense", date: `${p}-20`, amount: transAmounts[i], category: "交通費", memo: "定期・交通費" });
    data.push({ id: String(id++), type: "expense", date: `${p}-${i % 2 === 0 ? "18" : "22"}`, amount: leisAmounts[i], category: "娯楽費", memo: leisMemos[i] });
    if (clotheExpenses[i] > 0) data.push({ id: String(id++), type: "expense", date: `${p}-12`, amount: clotheExpenses[i], category: "衣服費", memo: clotheMemos[i] });
    if (medicalExpenses[i] > 0) data.push({ id: String(id++), type: "expense", date: `${p}-08`, amount: medicalExpenses[i], category: "医療費", memo: medicalMemos[i] });
    if (educationExpenses[i] > 0) data.push({ id: String(id++), type: "expense", date: `${p}-14`, amount: educationExpenses[i], category: "教育費", memo: educationMemos[i] });
  });
  return data;
}

const SAMPLE_DATA = generateSampleData();

function formatYen(n) { return "¥" + Math.abs(n).toLocaleString("ja-JP"); }
function getMonthKey(date) { return date.slice(0, 7); }
function getAllMonths(records) {
  return [...new Set(records.map(r => getMonthKey(r.date)))].sort().reverse();
}
function monthLabel(key) {
  const [y, m] = key.split("-");
  return `${y}年${parseInt(m)}月`;
}

function BarChart({ income, expense }) {
  const max = Math.max(income, expense, 1);
  const balance = income - expense;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <div style={{ display: "flex", gap: "20px", alignItems: "flex-end", height: "120px", padding: "0 8px" }}>
        {[
          { label: "収入", value: income, pct: (income/max)*100, color: "#4ade80" },
          { label: "支出", value: expense, pct: (expense/max)*100, color: "#f87171" },
          { label: "収支", value: balance, pct: (Math.abs(balance)/max)*100, color: balance >= 0 ? "#818cf8" : "#fb923c" },
        ].map(({ label, value, pct, color }) => (
          <div key={label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "5px", height: "100%", justifyContent: "flex-end" }}>
            <span style={{ fontSize: "10px", color, fontFamily: "monospace", textAlign: "center" }}>
              {label === "収支" ? (value >= 0 ? "+" : "-") : ""}{formatYen(value)}
            </span>
            <div style={{ width: "100%", height: `${Math.max(pct, 3)}%`, background: color, borderRadius: "6px 6px 0 0", transition: "height 0.5s ease", boxShadow: `0 0 16px ${color}55` }} />
            <span style={{ fontSize: "11px", color: "#d0d0e0", fontWeight: 600 }}>{label}</span>
          </div>
        ))}
      </div>
      <div style={{ height: "1px", background: "rgba(255,255,255,0.1)" }} />
    </div>
  );
}

function AnnualChart({ records }) {
  const months = ["01","02","03","04","05","06","07","08","09","10","11","12"];
  const data = months.map(m => {
    const key = `2025-${m}`;
    const recs = records.filter(r => getMonthKey(r.date) === key);
    return {
      m: parseInt(m),
      income: recs.filter(r => r.type === "income").reduce((s,r) => s+r.amount, 0),
      expense: recs.filter(r => r.type === "expense").reduce((s,r) => s+r.amount, 0),
    };
  });
  const max = Math.max(...data.map(d => Math.max(d.income, d.expense)), 1);
  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", height: "80px", gap: "3px" }}>
        {data.map(({ m, income, expense }) => (
          <div key={m} style={{ flex: 1, display: "flex", gap: "1px", alignItems: "flex-end", height: "100%" }}>
            <div style={{ flex: 1, height: `${(income/max)*100}%`, background: "#4ade80", borderRadius: "2px 2px 0 0", minHeight: "2px" }} />
            <div style={{ flex: 1, height: `${(expense/max)*100}%`, background: "#f87171", borderRadius: "2px 2px 0 0", minHeight: "2px" }} />
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: "3px", marginTop: "4px" }}>
        {data.map(({ m }) => <div key={m} style={{ flex: 1, textAlign: "center", fontSize: "9px", color: "#5050a0" }}>{m}</div>)}
      </div>
      <div style={{ display: "flex", gap: "12px", marginTop: "8px", justifyContent: "center" }}>
        <span style={{ fontSize: "10px", color: "#4ade80" }}>■ 収入</span>
        <span style={{ fontSize: "10px", color: "#f87171" }}>■ 支出</span>
      </div>
    </div>
  );
}

export default function Kakeibo() {
  const [records, setRecords] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("2025-12");
  const [tab, setTab] = useState("list");
  const [viewMode, setViewMode] = useState("monthly");
  const [form, setForm] = useState({
    type: "expense", date: new Date().toISOString().slice(0,10),
    amount: "", category: CATEGORIES_EXPENSE[0], memo: "",
  });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setRecords(JSON.parse(saved));
      else setRecords(SAMPLE_DATA);
    } catch (e) { setRecords(SAMPLE_DATA); }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch (e) { console.error("保存失敗", e); }
  }, [records, loaded]);

  const months = useMemo(() => getAllMonths(records), [records]);
  const filteredRecords = useMemo(() =>
    records.filter(r => getMonthKey(r.date) === selectedMonth).sort((a,b) => b.date.localeCompare(a.date)),
    [records, selectedMonth]
  );
  const totalIncome = filteredRecords.filter(r => r.type === "income").reduce((s,r) => s+r.amount, 0);
  const totalExpense = filteredRecords.filter(r => r.type === "expense").reduce((s,r) => s+r.amount, 0);
  const balance = totalIncome - totalExpense;
  const annualIncome = records.filter(r => r.date.startsWith("2025") && r.type === "income").reduce((s,r) => s+r.amount, 0);
  const annualExpense = records.filter(r => r.date.startsWith("2025") && r.type === "expense").reduce((s,r) => s+r.amount, 0);
  const categoryBreakdown = useMemo(() => {
    const map = {};
    filteredRecords.filter(r => r.type === "expense").forEach(r => { map[r.category] = (map[r.category]||0) + r.amount; });
    return Object.entries(map).sort((a,b) => b[1]-a[1]);
  }, [filteredRecords]);

  function handleFormChange(e) {
    const { name, value } = e.target;
    if (name === "type") setForm(f => ({ ...f, type: value, category: value === "income" ? CATEGORIES_INCOME[0] : CATEGORIES_EXPENSE[0] }));
    else setForm(f => ({ ...f, [name]: value }));
  }

  function handleAdd(e) {
    e.preventDefault();
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0) return;
    setRecords(r => [{ id: Date.now().toString(), type: form.type, date: form.date, amount: Number(form.amount), category: form.category, memo: form.memo }, ...r]);
    setForm(f => ({ ...f, amount: "", memo: "" }));
    setSelectedMonth(getMonthKey(form.date));
    setTab("list");
  }

  function handleDelete(id) { setRecords(r => r.filter(rec => rec.id !== id)); setDeleteConfirm(null); }

  const inputStyle = { width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "10px", color: "#f0f0fa", fontSize: "15px", fontFamily: "'Noto Sans JP', sans-serif", outline: "none", boxSizing: "border-box" };
  const labelStyle = { display: "block", fontSize: "12px", color: "#9090b0", marginBottom: "6px", letterSpacing: "0.05em", textTransform: "uppercase" };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%)", color: "#f0f0fa", fontFamily: "'Noto Sans JP', 'Hiragino Kaku Gothic ProN', sans-serif", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: "480px", display: "flex", flexDirection: "column" }}>

        {/* Header */}
        <div style={{ padding: "28px 24px 16px", borderBottom: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "26px" }}>💰</span>
              <div>
                <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 700, letterSpacing: "0.1em", color: "#e0e0f0" }}>家計簿</h1>
                <p style={{ margin: 0, fontSize: "11px", color: "#6060a0", letterSpacing: "0.05em" }}>KAKEIBO · 2025年</p>
              </div>
            </div>
            <div style={{ display: "flex", background: "rgba(255,255,255,0.06)", borderRadius: "8px", overflow: "hidden" }}>
              {[["monthly","月別"],["annual","年間"]].map(([v,l]) => (
                <button key={v} onClick={() => setViewMode(v)} style={{ padding: "6px 12px", border: "none", fontSize: "12px", cursor: "pointer", background: viewMode === v ? "rgba(129,140,248,0.3)" : "transparent", color: viewMode === v ? "#818cf8" : "#5050a0", fontWeight: viewMode === v ? 700 : 400 }}>{l}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Annual view */}
        {viewMode === "annual" && (
          <div style={{ padding: "20px 24px 40px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <div style={{ background: "rgba(74,222,128,0.1)", borderRadius: "14px", padding: "16px", border: "1px solid rgba(74,222,128,0.2)" }}>
                <div style={{ fontSize: "11px", color: "#4ade80", marginBottom: "6px" }}>年間収入</div>
                <div style={{ fontSize: "18px", fontWeight: 700, color: "#4ade80", fontFamily: "monospace" }}>{formatYen(annualIncome)}</div>
              </div>
              <div style={{ background: "rgba(248,113,113,0.1)", borderRadius: "14px", padding: "16px", border: "1px solid rgba(248,113,113,0.2)" }}>
                <div style={{ fontSize: "11px", color: "#f87171", marginBottom: "6px" }}>年間支出</div>
                <div style={{ fontSize: "18px", fontWeight: 700, color: "#f87171", fontFamily: "monospace" }}>{formatYen(annualExpense)}</div>
              </div>
            </div>
            <div style={{ background: "rgba(129,140,248,0.1)", borderRadius: "14px", padding: "16px", border: "1px solid rgba(129,140,248,0.2)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "13px", color: "#9090c0" }}>年間収支</span>
              <span style={{ fontSize: "22px", fontWeight: 700, color: annualIncome - annualExpense >= 0 ? "#818cf8" : "#fb923c", fontFamily: "monospace" }}>
                {annualIncome - annualExpense >= 0 ? "+" : "-"}{formatYen(annualIncome - annualExpense)}
              </span>
            </div>
            <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: "14px", padding: "16px", border: "1px solid rgba(255,255,255,0.07)" }}>
              <div style={{ fontSize: "11px", color: "#6060a0", marginBottom: "12px", letterSpacing: "0.1em" }}>月別推移（2025年）</div>
              <AnnualChart records={records} />
            </div>
            <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: "14px", padding: "16px", border: "1px solid rgba(255,255,255,0.07)" }}>
              <div style={{ fontSize: "11px", color: "#6060a0", marginBottom: "12px", letterSpacing: "0.1em" }}>月別サマリー</div>
              <div style={{ display: "grid", gridTemplateColumns: "auto 1fr 1fr 1fr", gap: "0", fontSize: "10px", color: "#5050a0", marginBottom: "6px", padding: "0 0 4px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                <span>月</span><span style={{ textAlign: "right" }}>収入</span><span style={{ textAlign: "right" }}>支出</span><span style={{ textAlign: "right" }}>収支</span>
              </div>
              {[...months].reverse().map(m => {
                const recs = records.filter(r => getMonthKey(r.date) === m);
                const inc = recs.filter(r => r.type === "income").reduce((s,r) => s+r.amount, 0);
                const exp = recs.filter(r => r.type === "expense").reduce((s,r) => s+r.amount, 0);
                const bal = inc - exp;
                return (
                  <div key={m} onClick={() => { setSelectedMonth(m); setViewMode("monthly"); setTab("list"); }}
                    style={{ display: "grid", gridTemplateColumns: "auto 1fr 1fr 1fr", gap: "0", padding: "7px 0", borderBottom: "1px solid rgba(255,255,255,0.04)", cursor: "pointer", transition: "background 0.1s" }}>
                    <span style={{ fontSize: "11px", color: "#8080c0" }}>{parseInt(m.split("-")[1])}月</span>
                    <span style={{ fontSize: "11px", color: "#4ade80", fontFamily: "monospace", textAlign: "right" }}>{formatYen(inc)}</span>
                    <span style={{ fontSize: "11px", color: "#f87171", fontFamily: "monospace", textAlign: "right" }}>{formatYen(exp)}</span>
                    <span style={{ fontSize: "11px", color: bal >= 0 ? "#818cf8" : "#fb923c", fontFamily: "monospace", textAlign: "right" }}>{bal >= 0 ? "+" : "-"}{formatYen(bal)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Monthly view */}
        {viewMode === "monthly" && (
          <>
            <div style={{ padding: "12px 24px", display: "flex", gap: "6px", overflowX: "auto", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              {months.map(m => (
                <button key={m} onClick={() => setSelectedMonth(m)} style={{ flexShrink: 0, padding: "5px 11px", borderRadius: "20px", border: "none", background: m === selectedMonth ? "linear-gradient(135deg, #818cf8, #6366f1)" : "rgba(255,255,255,0.07)", color: m === selectedMonth ? "#fff" : "#8080b0", fontSize: "12px", fontWeight: m === selectedMonth ? 700 : 400, cursor: "pointer", boxShadow: m === selectedMonth ? "0 0 14px #6366f155" : "none" }}>
                  {monthLabel(m)}
                </button>
              ))}
            </div>

            <div style={{ padding: "16px 24px 0", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <div style={{ background: "rgba(74,222,128,0.1)", borderRadius: "14px", padding: "14px", border: "1px solid rgba(74,222,128,0.2)" }}>
                <div style={{ fontSize: "11px", color: "#4ade80", marginBottom: "5px" }}>収入</div>
                <div style={{ fontSize: "19px", fontWeight: 700, color: "#4ade80", fontFamily: "monospace" }}>{formatYen(totalIncome)}</div>
              </div>
              <div style={{ background: "rgba(248,113,113,0.1)", borderRadius: "14px", padding: "14px", border: "1px solid rgba(248,113,113,0.2)" }}>
                <div style={{ fontSize: "11px", color: "#f87171", marginBottom: "5px" }}>支出</div>
                <div style={{ fontSize: "19px", fontWeight: 700, color: "#f87171", fontFamily: "monospace" }}>{formatYen(totalExpense)}</div>
              </div>
            </div>
            <div style={{ padding: "10px 24px 0" }}>
              <div style={{ background: balance >= 0 ? "rgba(129,140,248,0.1)" : "rgba(251,146,60,0.1)", borderRadius: "14px", padding: "14px", border: `1px solid ${balance >= 0 ? "rgba(129,140,248,0.25)" : "rgba(251,146,60,0.25)"}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "13px", color: "#9090c0" }}>収支バランス</span>
                <span style={{ fontSize: "21px", fontWeight: 700, color: balance >= 0 ? "#818cf8" : "#fb923c", fontFamily: "monospace" }}>{balance >= 0 ? "+" : "-"}{formatYen(balance)}</span>
              </div>
            </div>

            <div style={{ padding: "12px 24px 0" }}>
              <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: "14px", padding: "16px", border: "1px solid rgba(255,255,255,0.07)" }}>
                <div style={{ fontSize: "11px", color: "#6060a0", marginBottom: "12px", letterSpacing: "0.1em" }}>月別グラフ</div>
                <BarChart income={totalIncome} expense={totalExpense} />
              </div>
            </div>

            {categoryBreakdown.length > 0 && (
              <div style={{ padding: "10px 24px 0" }}>
                <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: "14px", padding: "16px", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <div style={{ fontSize: "11px", color: "#6060a0", marginBottom: "12px", letterSpacing: "0.1em" }}>支出カテゴリ内訳</div>
                  {categoryBreakdown.map(([cat, amt]) => (
                    <div key={cat} style={{ marginBottom: "8px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "3px" }}>
                        <span style={{ fontSize: "12px", color: "#b0b0d0" }}>{cat}</span>
                        <span style={{ fontSize: "12px", color: "#f87171", fontFamily: "monospace" }}>{formatYen(amt)}</span>
                      </div>
                      <div style={{ height: "3px", background: "rgba(255,255,255,0.07)", borderRadius: "2px", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${totalExpense > 0 ? (amt/totalExpense)*100 : 0}%`, background: "#f87171", borderRadius: "2px", transition: "width 0.5s ease" }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: "flex", margin: "14px 24px 0", borderRadius: "12px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)" }}>
              {[["list","📋 一覧"],["add","➕ 追加"]].map(([t,label]) => (
                <button key={t} onClick={() => setTab(t)} style={{ flex: 1, padding: "10px", border: "none", background: tab === t ? "rgba(129,140,248,0.2)" : "transparent", color: tab === t ? "#818cf8" : "#6060a0", fontSize: "13px", fontWeight: tab === t ? 700 : 400, cursor: "pointer" }}>{label}</button>
              ))}
            </div>

            {tab === "add" && (
              <form onSubmit={handleAdd} style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: "14px" }}>
                <div>
                  <label style={labelStyle}>種別</label>
                  <div style={{ display: "flex", gap: "8px" }}>
                    {[["income","💚 収入"],["expense","❤️ 支出"]].map(([v,l]) => (
                      <button key={v} type="button" onClick={() => handleFormChange({ target: { name: "type", value: v } })} style={{ flex: 1, padding: "10px", borderRadius: "10px", border: form.type === v ? `1px solid ${v === "income" ? "rgba(74,222,128,0.4)" : "rgba(248,113,113,0.4)"}` : "1px solid transparent", background: form.type === v ? (v === "income" ? "rgba(74,222,128,0.2)" : "rgba(248,113,113,0.2)") : "rgba(255,255,255,0.06)", color: form.type === v ? (v === "income" ? "#4ade80" : "#f87171") : "#6060a0", fontWeight: form.type === v ? 700 : 400, cursor: "pointer", fontSize: "14px" }}>{l}</button>
                    ))}
                  </div>
                </div>
                <div><label style={labelStyle}>日付</label><input type="date" name="date" value={form.date} onChange={handleFormChange} style={inputStyle} required /></div>
                <div><label style={labelStyle}>金額（円）</label><input type="number" name="amount" value={form.amount} onChange={handleFormChange} placeholder="0" min="1" style={inputStyle} required /></div>
                <div>
                  <label style={labelStyle}>カテゴリ</label>
                  <select name="category" value={form.category} onChange={handleFormChange} style={inputStyle}>
                    {(form.type === "income" ? CATEGORIES_INCOME : CATEGORIES_EXPENSE).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div><label style={labelStyle}>メモ（任意）</label><input type="text" name="memo" value={form.memo} onChange={handleFormChange} placeholder="メモを入力..." style={inputStyle} /></div>
                <button type="submit" style={{ padding: "14px", borderRadius: "12px", border: "none", background: "linear-gradient(135deg, #818cf8, #6366f1)", color: "#fff", fontSize: "15px", fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 20px rgba(99,102,241,0.4)" }}>記録する</button>
              </form>
            )}

            {tab === "list" && (
              <div style={{ padding: "12px 24px 40px", display: "flex", flexDirection: "column", gap: "7px" }}>
                {filteredRecords.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "40px", color: "#4040a0", fontSize: "14px" }}>
                    <div style={{ fontSize: "32px", marginBottom: "8px" }}>📝</div>この月の記録がありません
                  </div>
                ) : filteredRecords.map(r => (
                  <div key={r.id} style={{ background: "rgba(255,255,255,0.04)", borderRadius: "12px", padding: "12px 14px", border: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: r.type === "income" ? "rgba(74,222,128,0.15)" : "rgba(248,113,113,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", flexShrink: 0 }}>
                      {r.type === "income" ? "💚" : "❤️"}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: "13px", color: "#b0b0d0", fontWeight: 600 }}>{r.category}</span>
                        <span style={{ fontSize: "14px", fontWeight: 700, fontFamily: "monospace", color: r.type === "income" ? "#4ade80" : "#f87171" }}>{r.type === "income" ? "+" : "-"}{formatYen(r.amount)}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "2px" }}>
                        <span style={{ fontSize: "11px", color: "#5050a0" }}>{r.date}{r.memo ? ` · ${r.memo}` : ""}</span>
                        <button onClick={() => setDeleteConfirm(r.id)} style={{ background: "none", border: "none", color: "#5050a0", cursor: "pointer", fontSize: "12px", padding: "0" }}>🗑️</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {deleteConfirm && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
            <div style={{ background: "#1a1a2e", borderRadius: "18px", padding: "28px 24px", border: "1px solid rgba(255,255,255,0.1)", maxWidth: "300px", width: "90%", textAlign: "center" }}>
              <div style={{ fontSize: "32px", marginBottom: "12px" }}>🗑️</div>
              <p style={{ color: "#d0d0f0", marginBottom: "20px", fontSize: "15px" }}>この記録を削除しますか？</p>
              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={() => setDeleteConfirm(null)} style={{ flex: 1, padding: "10px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.1)", background: "transparent", color: "#8080c0", cursor: "pointer", fontSize: "14px" }}>キャンセル</button>
                <button onClick={() => handleDelete(deleteConfirm)} style={{ flex: 1, padding: "10px", borderRadius: "10px", border: "none", background: "#f87171", color: "#fff", cursor: "pointer", fontSize: "14px", fontWeight: 700 }}>削除</button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
