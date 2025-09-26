// app/page.tsx
"use client"; // 告诉 Next.js 这是在浏览器中运行的，可以有交互

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// 使用我们放在 .env.local 文件里的“钥匙”来创建 Supabase 连接
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

export default function Home() {
  // --- 状态管理：用来存放我们的数据 ---
  // 'transactions' 是一个列表，用来存放从数据库读出来的所有记账记录
  const [transactions, setTransactions] = useState<any[]>([]);
  // 'description' 是用户在输入框里输入的描述
  const [description, setDescription] = useState('');
  // 'amount' 是用户在输入框里输入的金额
  const [amount, setAmount] = useState('');

  // --- 数据获取：从 Supabase 加载数据 ---
  async function fetchTransactions() {
    // 从 'transactions' 表里查询所有数据 (*)，按创建时间倒序排列
    const { data, error } = await supabase.from('transactions').select('*').order('created_at', { ascending: false });
    if (data) {
      setTransactions(data); // 如果成功获取到数据，就更新到我们的列表里
    }
    if (error) {
      console.error('获取数据失败:', error);
    }
  }

  // --- 初始加载：当页面第一次打开时，自动运行一次 fetchTransactions ---
  useEffect(() => {
    fetchTransactions();
  }, []);

  // --- 数据提交：当用户点击“添加”按钮时运行 ---
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); // 防止页面刷新

    if (!description || !amount) {
      alert('请输入描述和金额！');
      return;
    }

    // 向 'transactions' 表里插入一条新数据
    const { error } = await supabase.from('transactions').insert([
      { description: description, amount: parseFloat(amount) }
    ]);

    if (error) {
      console.error('添加失败:', error);
      alert('添加失败！');
    } else {
      // 添加成功后，清空输入框并重新加载列表
      setDescription('');
      setAmount('');
      await fetchTransactions();
    }
  }

  // --- 页面显示：这是用户能看到的 HTML 内容 ---
  return (
    <div style={{ maxWidth: '600px', margin: '50px auto', fontFamily: 'sans-serif' }}>
      <h1 style={{ textAlign: 'center' }}>我的迷你记账本</h1>

      {/* 这是输入表单 */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="描述 (如: 买了杯咖啡)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{ padding: '10px', flex: 1 }}
        />
        <input
          type="number"
          placeholder="金额"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={{ padding: '10px' }}
        />
        <button type="submit" style={{ padding: '10px 20px' }}>添加</button>
      </form>

      {/* 这是记账列表 */}
      <div>
        <h2 style={{ borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>账单列表</h2>
        <ul>
          {transactions.map((t) => (
            <li key={t.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #eee' }}>
              <span>{t.description}</span>
              <span>RM {t.amount}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}