import { useEffect, useState } from "react";
import Head from "next/head";
import Layout from "@/components/Layout";
import { getProfileAPI, getActivityAPI } from "@/services/api";
import { 
  StatusCard, 
  Card 
} from "@/components/DashboardUI";
import {
  ChatBubbleLeftRightIcon,
  PhotoIcon,
  CpuChipIcon,
  DocumentTextIcon,
  ChartBarIcon,
  UserCircleIcon,
  SparklesIcon
} from "@heroicons/react/24/outline";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from "recharts";
import { cn } from "@/utils/cn";

export default function Analytics() {
  const [profile, setProfile] = useState(null);
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resProfile, resActivity] = await Promise.all([
          getProfileAPI(),
          getActivityAPI()
        ]);
        setProfile(resProfile.data.data);
        setActivity(resActivity.data.data);
      } catch (err) {
        console.error("Failed to fetch data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const chatCount = profile?.usage?.chat_count || 0;
  const imageCount = profile?.usage?.image_count || 0;
  const resumeCount = profile?.usage?.resume_count || 0;
  const scoreCount = profile?.usage?.score_count || 0;
  const totalRequests = chatCount + imageCount + resumeCount + scoreCount;

  const trafficData = [
    { name: "AI Chat", value: chatCount, color: "#6366f1" },
    { name: "Image Gen", value: imageCount, color: "#a855f7" },
    { name: "Resumes", value: resumeCount, color: "#10b981" },
    { name: "Scores", value: scoreCount, color: "#f59e0b" },
  ].filter(d => d.value > 0);

  const chartData = activity?.chart || [];
  const feed = activity?.feed || [];

  return (
    <>
      <Head>
        <title>Analytics | NeuralForge</title>
      </Head>
      <Layout title="Analytics">
        <div className="flex flex-col gap-8 animate-fade-in">
          
          {/* Header Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatusCard 
              label="Total Processing" 
              value={totalRequests} 
              trend="up" 
              trendValue="12.5%" 
              icon={CpuChipIcon} 
              color="bg-indigo-500/10"
            />
            <StatusCard 
              label="Conversations" 
              value={chatCount} 
              trend="up" 
              trendValue="8.2%" 
              icon={ChatBubbleLeftRightIcon} 
              color="bg-blue-500/10"
            />
            <StatusCard 
              label="Creatives" 
              value={imageCount} 
              trend="up" 
              trendValue="24.1%" 
              icon={PhotoIcon} 
              color="bg-purple-500/10"
            />
            <StatusCard 
              label="Account Tier" 
              value={profile?.plan?.toUpperCase() || "LITE"} 
              icon={SparklesIcon} 
              color="bg-emerald-500/10"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Usage Line Chart */}
            <div className="lg:col-span-2">
               <Card title="Traffic Growth" subtitle="Daily API requests over the last 7 days">
                  <div className="h-[350px] w-full pt-6">
                     <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                           <defs>
                              <linearGradient id="colorChat" x1="0" y1="0" x2="0" y2="1">
                                 <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                 <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                              </linearGradient>
                           </defs>
                           <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                           <XAxis 
                              dataKey="day" 
                              axisLine={false} 
                              tickLine={false} 
                              tick={{fill: '#64748b', fontSize: 12}}
                           />
                           <YAxis 
                              axisLine={false} 
                              tickLine={false} 
                              tick={{fill: '#64748b', fontSize: 12}}
                              allowDecimals={false}
                           />
                           <Tooltip 
                              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                           />
                           <Area 
                              type="monotone" 
                              dataKey="requests" 
                              stroke="#6366f1" 
                              strokeWidth={3}
                              fillOpacity={1} 
                              fill="url(#colorChat)" 
                           />
                        </AreaChart>
                     </ResponsiveContainer>
                  </div>
               </Card>
            </div>

            {/* Allocation Doughnut */}
            <div className="lg:col-span-1">
               <Card title="Module Distribution" subtitle="System resource allocation by feature">
                  <div className="h-[300px] w-full flex items-center justify-center relative">
                     <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                           <Pie
                              data={trafficData}
                              cx="50%"
                              cy="50%"
                              innerRadius={75}
                              outerRadius={95}
                              paddingAngle={10}
                              dataKey="value"
                           >
                              {trafficData.map((entry, index) => (
                                 <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                           </Pie>
                           <Tooltip />
                        </PieChart>
                     </ResponsiveContainer>
                     <div className="absolute text-center">
                        <span className="text-3xl font-black text-white">{totalRequests}</span>
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Calls</p>
                     </div>
                  </div>
                  <div className="space-y-3 mt-4">
                     {trafficData.map((item) => (
                        <div key={item.name} className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5">
                           <div className="flex items-center gap-3">
                              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                              <span className="text-sm font-medium text-gray-300">{item.name}</span>
                           </div>
                           <span className="text-sm font-bold text-white">
                              {totalRequests > 0 ? Math.round((item.value / totalRequests) * 100) : 0}%
                           </span>
                        </div>
                     ))}
                  </div>
               </Card>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             {/* Secondary Stats */}
             <Card title="Activity Log" subtitle="Audit trail of system interactions">
                <div className="space-y-6 pt-4 h-[350px] overflow-y-auto pr-2">
                   {feed.length === 0 ? (
                     <div className="text-center text-sm text-gray-500 py-10">No recent activity found.</div>
                   ) : feed.map((item, i) => (
                     <div key={i} className="flex items-center justify-between group cursor-pointer">
                        <div className="flex items-center gap-4">
                           <div className="w-1.5 h-8 bg-white/5 rounded-full group-hover:bg-indigo-500/50 transition-colors" />
                           <div>
                              <p className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">{item.label}</p>
                              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{item.time}</p>
                           </div>
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Success</span>
                     </div>
                   ))}
                </div>
             </Card>

             <Card title="User Insights" subtitle="Current member profile metadata">
                <div className="space-y-4 pt-4">
                   <div className="flex items-center gap-5 p-5 bg-white/5 border border-white/5 rounded-[2rem]">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-2xl">
                         <UserCircleIcon className="w-10 h-10 text-white" />
                      </div>
                      <div>
                         <h4 className="text-xl font-bold text-white leading-tight">{profile?.name || "Member Node"}</h4>
                         <p className="text-gray-500 text-sm">{profile?.email}</p>
                      </div>
                   </div>
                   
                   <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                         <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Join Date</p>
                         <p className="text-sm font-bold text-white">
                           {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'Active'}
                         </p>
                      </div>
                      <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                         <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Global Rank</p>
                         <p className="text-sm font-bold text-indigo-400">#1,245 Top Tier</p>
                      </div>
                   </div>
                </div>
             </Card>
          </div>

        </div>
      </Layout>
    </>
  );
}

