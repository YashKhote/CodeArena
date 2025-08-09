import React, { useEffect, useState } from 'react';
import { Trophy, CheckCircle, BarChart2, PieChart, Activity, TrendingUp, List, Calendar, Target } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, isSupabaseConfigured, mockContests } from '../lib/supabase';
import { Contest, UserSubmission, CodeforcesProblem } from '../types';

// Fade-in animation utility
const FadeIn: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => (
  <div style={{ animation: `fadeIn 0.7s ease ${delay}s both` }}>
    {children}
    <style>{`
      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(16px); }
        to { opacity: 1; transform: none; }
      }
    `}</style>
  </div>
);

// Stats Summary Card
const StatsSummary: React.FC<{ stats: any }> = ({ stats }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
    <FadeIn><div className="bg-white dark:bg-gray-900 rounded-xl shadow p-6 flex items-center space-x-4 border border-gray-100 dark:border-gray-800">
      <Trophy className="w-8 h-8 text-blue-500" />
      <div>
        <div className="text-sm text-gray-500 dark:text-gray-400">Contests</div>
        <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalContests}</div>
      </div>
    </div></FadeIn>
    <FadeIn delay={0.1}><div className="bg-white dark:bg-gray-900 rounded-xl shadow p-6 flex items-center space-x-4 border border-gray-100 dark:border-gray-800">
      <CheckCircle className="w-8 h-8 text-green-500" />
      <div>
        <div className="text-sm text-gray-500 dark:text-gray-400">Problems Solved</div>
        <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalSolved}</div>
      </div>
    </div></FadeIn>
    <FadeIn delay={0.2}><div className="bg-white dark:bg-gray-900 rounded-xl shadow p-6 flex items-center space-x-4 border border-gray-100 dark:border-gray-800">
      <TrendingUp className="w-8 h-8 text-purple-500" />
      <div>
        <div className="text-sm text-gray-500 dark:text-gray-400">Avg Rating</div>
        <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.avgRating}</div>
      </div>
    </div></FadeIn>
  </div>
);

// Rating Distribution Bar Chart
const RatingBarChart: React.FC<{ data: { range: string; count: number }[] }> = ({ data }) => {
  const max = Math.max(...data.map(d => d.count), 1);
  return (
    <FadeIn>
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow p-6 border border-gray-100 dark:border-gray-800 mb-8">
        <div className="flex items-center mb-4">
          <BarChart2 className="w-6 h-6 text-blue-500 mr-2" />
          <span className="font-semibold text-gray-900 dark:text-white">Rating Distribution</span>
        </div>
        <div className="space-y-3">
          {data.map((d, i) => (
            <div key={d.range} className="flex items-center">
              <span className="w-24 text-sm text-gray-600 dark:text-gray-400">{d.range}</span>
              <div className="flex-1 mx-2 h-4 bg-gray-200 dark:bg-gray-800 rounded">
                <div
                  className="h-4 rounded bg-blue-400 dark:bg-blue-600 transition-all"
                  style={{ width: `${(d.count / max) * 100}%`, minWidth: 8 }}
                ></div>
              </div>
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">{d.count}</span>
            </div>
          ))}
        </div>
      </div>
    </FadeIn>
  );
};

// Tag Performance Pie Chart (SVG, simple)
const TagPieChart: React.FC<{ data: { tag: string; count: number }[] }> = ({ data }) => {
  // Pie chart math
  const total = data.reduce((sum, d) => sum + d.count, 0) || 1;
  let startAngle = 0;
  const colors = [
    'fill-blue-400', 'fill-green-400', 'fill-yellow-400', 'fill-purple-400', 'fill-pink-400', 'fill-orange-400',
  ];
  const slices = data.map((d, i) => {
    const angle = (d.count / total) * 360;
    const x1 = 50 + 50 * Math.cos((Math.PI * startAngle) / 180);
    const y1 = 50 + 50 * Math.sin((Math.PI * startAngle) / 180);
    const x2 = 50 + 50 * Math.cos((Math.PI * (startAngle + angle)) / 180);
    const y2 = 50 + 50 * Math.sin((Math.PI * (startAngle + angle)) / 180);
    const largeArc = angle > 180 ? 1 : 0;
    const path = `M50,50 L${x1},${y1} A50,50 0 ${largeArc},1 ${x2},${y2} Z`;
    startAngle += angle;
    return { path, color: colors[i % colors.length], tag: d.tag, count: d.count };
  });
  return (
    <FadeIn>
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow p-6 border border-gray-100 dark:border-gray-800 mb-8 flex flex-col md:flex-row items-center">
        <div className="flex items-center mb-4 md:mb-0 md:mr-8">
          <PieChart className="w-6 h-6 text-pink-500 mr-2" />
          <span className="font-semibold text-gray-900 dark:text-white">Tag Performance</span>
        </div>
        <div className="flex items-center">
          <svg width="120" height="120" viewBox="0 0 100 100" className="mr-6">
            {slices.map((s, i) => (
              <path key={i} d={s.path} className={s.color} />
            ))}
          </svg>
          <div className="space-y-2">
            {data.map((d, i) => (
              <div key={d.tag} className="flex items-center space-x-2">
                <span className={`inline-block w-3 h-3 rounded-full ${colors[i % colors.length]}`}></span>
                <span className="text-sm text-gray-700 dark:text-gray-200">{d.tag}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">({d.count})</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </FadeIn>
  );
};

// Recent Activity Feed
const RecentActivity: React.FC<{ data: { name: string; date: string; problems: number; completed: boolean }[] }> = ({ data }) => (
  <FadeIn>
    <div className="bg-white dark:bg-gray-900 rounded-xl shadow p-6 border border-gray-100 dark:border-gray-800">
      <div className="flex items-center mb-4">
        <Activity className="w-6 h-6 text-green-500 mr-2" />
        <span className="font-semibold text-gray-900 dark:text-white">Recent Activity</span>
      </div>
      <ul className="divide-y divide-gray-200 dark:divide-gray-800">
        {data.map((c, i) => (
          <li key={i} className="py-4 flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <List className="w-4 h-4 text-blue-400" />
                <span className="font-semibold text-gray-800 dark:text-white">{c.name}</span>
              </div>
              <div className="flex items-center space-x-2 mt-1 text-xs text-gray-500 dark:text-gray-400">
                <Calendar className="w-4 h-4" />
                <span>{new Date(c.date).toLocaleDateString()}</span>
                <Target className="w-4 h-4 text-green-400" />
                <span>{c.problems} problems</span>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${c.completed ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'}`}>{c.completed ? 'Completed' : 'In Progress'}</span>
          </li>
        ))}
      </ul>
    </div>
  </FadeIn>
);

function getRatingRange(rating: number | undefined): string {
  if (rating === undefined) return 'Unrated';
  if (rating < 1000) return '800-1000';
  if (rating < 1200) return '1000-1200';
  if (rating < 1400) return '1200-1400';
  if (rating < 1600) return '1400-1600';
  if (rating < 1800) return '1600-1800';
  if (rating < 2000) return '1800-2000';
  return '2000+';
}

const Analytics: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalContests: 0, totalSolved: 0, avgRating: 0, completion: 0 });
  const [ratingDist, setRatingDist] = useState<{ range: string; count: number }[]>([]);
  const [tagPerf, setTagPerf] = useState<{ tag: string; count: number }[]>([]);
  const [recent, setRecent] = useState<{ name: string; date: string; problems: number; completed: boolean }[]>([]);
  const [contestBreakdown, setContestBreakdown] = useState<any[]>([]);
  const [recentSolvedProblems, setRecentSolvedProblems] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      let contests: Contest[] = [];
      let allProblems: (CodeforcesProblem & { contest_id?: string })[] = [];
      if (!user) {
        setLoading(false);
        return;
      }
      if (isSupabaseConfigured && supabase) {
        // Fetch contests
        const { data: contestData } = await supabase
          .from('contests')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
        contests = contestData || [];
        // Fetch all problems for these contests
        const contestIds = contests.map(c => c.id);
        const { data: problemsData } = await supabase
          .from('problems')
          .select('*')
          .in('contest_id', contestIds);
        allProblems = problemsData || [];
      } else {
        contests = mockContests as unknown as Contest[];
        // Attach problems from mockContests
        allProblems = [];
        contests.forEach(contest => {
          if (Array.isArray(contest.problems)) {
            contest.problems.forEach(p => allProblems.push({ ...p, contest_id: contest.id }));
          }
        });
      }

      // Attach problems to each contest
      const contestsWithProblems = contests.map(contest => {
        const problems = allProblems.filter(p => (p.contest_id || p.contestId?.toString()) === contest.id);
        return { ...contest, problems };
      });

      // Use solvedProblems from localStorage
      const solvedProblemsRaw = localStorage.getItem('solvedProblems');
      const solvedProblemsSet = solvedProblemsRaw ? new Set<string>(JSON.parse(solvedProblemsRaw)) : new Set<string>();
      // Only count solved problems that exist in allProblems
      const allProblemKeys = allProblems.map(p => `${p.contestId ?? ''}${p.index ?? ''}`);
      const totalSolved = Array.from(solvedProblemsSet).filter(pid => allProblemKeys.includes(pid)).length;
      // Completion rate
      const totalProblems = allProblems.length;
      const completion = totalProblems > 0 ? Math.round((totalSolved / totalProblems) * 100) : 0;
      // Average rating
      const avgRating = allProblems.length > 0 ? Math.round(
        allProblems.reduce((sum, p) => sum + (p.rating || 0), 0) / allProblems.length
      ) : 0;
      // Rating distribution (for solved problems)
      const ratingBuckets: Record<string, number> = {};
      Array.from(solvedProblemsSet).forEach(pid => {
        const prob = allProblems.find(p => `${p.contestId ?? ''}${p.index ?? ''}` === pid);
        const range = getRatingRange(prob?.rating);
        ratingBuckets[range] = (ratingBuckets[range] || 0) + 1;
      });
      const ratingDistArr = [
        '800-1000', '1000-1200', '1200-1400', '1400-1600', '1600-1800', '1800-2000', '2000+'
      ].map(range => ({ range, count: ratingBuckets[range] || 0 }));
      // Tag performance (for solved problems)
      const tagCount: Record<string, number> = {};
      Array.from(solvedProblemsSet).forEach(pid => {
        const prob = allProblems.find(p => `${p.contestId ?? ''}${p.index ?? ''}` === pid);
        if (prob && Array.isArray(prob.tags)) {
          prob.tags.forEach(tag => {
            tagCount[tag] = (tagCount[tag] || 0) + 1;
          });
        }
      });
      const tagPerfArr = Object.entries(tagCount).map(([tag, count]) => ({ tag, count }));
      // Recent activity (last 5 contests)
      const recentArr = contestsWithProblems.slice(0, 5).map(contest => {
        const contestProblems = Array.isArray(contest.problems) ? contest.problems : [];
        const solved = contestProblems.filter(p => {
          const problemKey = (p as any).id 
            ? `${contest.id}-${(p as any).id}`
            : `${contest.id}-${p.contestId ?? ''}-${p.index ?? ''}`;
          return solvedProblemsSet.has(problemKey);
        }).length;
        return {
          name: contest.name,
          date: contest.created_at,
          problems: contestProblems.length,
          completed: contestProblems.length > 0 && solved === contestProblems.length,
        };
      });
      setStats({
        totalContests: contests.length,
        totalSolved,
        avgRating,
        completion,
      });
      setRatingDist(ratingDistArr);
      setTagPerf(tagPerfArr);
      setRecent(recentArr);

      // Per-contest breakdown
      const breakdown = contestsWithProblems.map(contest => {
        const contestProblems = Array.isArray(contest.problems) ? contest.problems : [];
        // Use the same key format as ContestDetail.tsx: ${contestId}-${problemId} or ${contestId}-${contestId}-${index}
        const problemKeys = contestProblems.map(p => {
          if ((p as any).id) {
            return `${contest.id}-${(p as any).id}`;
          } else {
            return `${contest.id}-${p.contestId ?? ''}-${p.index ?? ''}`;
          }
        });
        const solved = problemKeys.filter(pid => solvedProblemsSet.has(pid)).length;
        const avg = contestProblems.length > 0 ? Math.round(contestProblems.reduce((sum, p) => sum + (p.rating || 0), 0) / contestProblems.length) : 0;
        return {
          name: contest.name,
          problems: contestProblems.length,
          solved,
          completion: contestProblems.length > 0 ? Math.round((solved / contestProblems.length) * 100) : 0,
          avgRating: avg,
          date: contest.created_at ? new Date(contest.created_at).toLocaleDateString() : '',
        };
      });
      setContestBreakdown(breakdown);

      // Problems Solved stat: sum of all solved in breakdown
      const totalSolvedFromBreakdown = breakdown.reduce((sum, c) => sum + c.solved, 0);
      setStats(s => ({ ...s, totalSolved: totalSolvedFromBreakdown }));

      // Recent solved problems (last 5)
      const solvedTimestampsRaw = localStorage.getItem('solvedTimestamps');
      let solvedTimestamps: Record<string, number> = {};
      try {
        solvedTimestamps = solvedTimestampsRaw ? JSON.parse(solvedTimestampsRaw) : {};
      } catch { solvedTimestamps = {}; }
      // Only keep those that are still solved
      const filteredSolved = Object.entries(solvedTimestamps)
        .filter(([key]) => solvedProblemsSet.has(key));
      // Sort by most recent
      filteredSolved.sort((a, b) => b[1] - a[1]);
      // Get the 5 most recent
      const mostRecent = filteredSolved.slice(0, 5).map(([key, ts]) => {
        // Find the problem
        let problem: any = null;
        let contestName = '';
        for (const contest of contestsWithProblems) {
          const found = contest.problems.find((p: any) => {
            const problemKey = (p as any).id 
              ? `${contest.id}-${(p as any).id}`
              : `${contest.id}-${p.contestId ?? ''}-${p.index ?? ''}`;
            return problemKey === key;
          });
          if (found) {
            problem = found;
            contestName = contest.name;
            break;
          }
        }
        return problem && {
          name: problem.name,
          contest: contestName,
          rating: problem.rating,
          tags: problem.tags,
          url: problem.url || (problem.contestId && problem.index ? `https://codeforces.com/problemset/problem/${problem.contestId}/${problem.index}` : ''),
          solvedAt: ts,
        };
      }).filter(Boolean);
      setRecentSolvedProblems(mostRecent);

      setLoading(false);
    };
    fetchData();
  }, [user]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96 space-y-4">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-500 dark:text-gray-400">Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 flex items-center"><BarChart2 className="w-8 h-8 mr-3 text-blue-500" /> Analytics</h1>
      <StatsSummary stats={stats} />

      {/* Per-Contest Breakdown Table */}
      <div className="mb-10">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center"><Trophy className="w-6 h-6 mr-2 text-blue-400" />Per-Contest Breakdown</h2>
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow p-6 border border-gray-100 dark:border-gray-800 overflow-x-auto">
          <table className="min-w-full text-sm rounded-lg">
            <thead>
              <tr className="bg-gradient-to-r from-blue-200 via-blue-50 to-blue-200 dark:from-[#2d3340] dark:via-[#23272f] dark:to-[#2d3340] text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700">
                <th className="px-6 py-3 text-left font-bold tracking-wide">Contest</th>
                <th className="px-6 py-3 text-center font-bold tracking-wide">Problems</th>
                <th className="px-6 py-3 text-center font-bold tracking-wide">Solved</th>
                <th className="px-6 py-3 text-center font-bold tracking-wide">Completion</th>
                <th className="px-6 py-3 text-center font-bold tracking-wide">Avg Rating</th>
                <th className="px-6 py-3 text-center font-bold tracking-wide">Date</th>
              </tr>
            </thead>
            <tbody>
              {contestBreakdown.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-6 text-gray-400">No contests found</td></tr>
              ) : (
                contestBreakdown.map((c, i) => (
                  <tr key={i} className="border-b border-gray-200 dark:border-gray-700 hover:bg-blue-100/60 dark:hover:bg-[#2d3340]/60 transition-colors">
                    <td className="px-6 py-3 font-semibold text-gray-900 dark:text-gray-100 whitespace-nowrap">{c.name}</td>
                    <td className="px-6 py-3 text-center text-gray-900 dark:text-gray-100">{c.problems}</td>
                    <td className="px-6 py-3 text-center text-gray-900 dark:text-gray-100">{c.solved}</td>
                    <td className="px-6 py-3 text-center">
                      <span className={`inline-block px-2 py-1 rounded-full text-xs font-bold ${c.completion === 100 ? 'bg-green-200 text-green-900 dark:bg-green-700 dark:text-green-100' : c.completion > 0 ? 'bg-blue-200 text-blue-900 dark:bg-blue-700 dark:text-blue-100' : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200'}`}>{c.completion}%</span>
                    </td>
                    <td className="px-6 py-3 text-center text-gray-900 dark:text-gray-100">{c.avgRating}</td>
                    <td className="px-6 py-3 text-center text-gray-900 dark:text-gray-100">{c.date}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* Recent Solved Problems */}
      <div className="mb-10">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center"><CheckCircle className="w-6 h-6 mr-2 text-green-400" />Recent Solved Problems</h2>
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow p-6 border border-gray-100 dark:border-gray-800 overflow-x-auto">
          {recentSolvedProblems.length === 0 ? (
            <div className="text-center text-gray-400 py-6">No problems solved yet.</div>
          ) : (
            <table className="min-w-full text-sm rounded-lg">
              <thead>
                <tr className="bg-gradient-to-r from-blue-200 via-blue-50 to-blue-200 dark:from-[#2d3340] dark:via-[#23272f] dark:to-[#2d3340] text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700">
                  <th className="px-6 py-3 text-left font-bold tracking-wide">Problem</th>
                  <th className="px-6 py-3 text-left font-bold tracking-wide">Contest</th>
                  <th className="px-6 py-3 text-center font-bold tracking-wide">Rating</th>
                  <th className="px-6 py-3 text-left font-bold tracking-wide">Tags</th>
                  <th className="px-6 py-3 text-center font-bold tracking-wide">Solved At</th>
                  <th className="px-6 py-3 text-center font-bold tracking-wide">Link</th>
                </tr>
              </thead>
              <tbody>
                {recentSolvedProblems.map((p, i) => (
                  <tr key={i} className="border-b border-gray-200 dark:border-gray-700 hover:bg-blue-100/60 dark:hover:bg-[#2d3340]/60 transition-colors">
                    <td className="px-6 py-3 font-semibold text-gray-900 dark:text-gray-100 whitespace-nowrap">{p.name}</td>
                    <td className="px-6 py-3 text-gray-900 dark:text-gray-100 whitespace-nowrap">{p.contest}</td>
                    <td className="px-6 py-3 text-center text-gray-900 dark:text-gray-100">{p.rating ?? '-'}</td>
                    <td className="px-6 py-3 text-left">
                      {p.tags && p.tags.length > 0 ? p.tags.map((tag: string) => (
                        <span key={tag} className="inline-block bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded px-2 py-0.5 text-xs font-medium mr-1 mb-1">{tag}</span>
                      )) : '-'}
                    </td>
                    <td className="px-6 py-3 text-center text-gray-900 dark:text-gray-100">{new Date(p.solvedAt).toLocaleString()}</td>
                    <td className="px-6 py-3 text-center">
                      {p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-300 underline font-medium">View</a> : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
      {/* Removed Rating Distribution and Tag Performance charts as requested */}
      <div className="mt-8">
        <RecentActivity data={recent} />
      </div>
    </div>
  );
};

export default Analytics; 