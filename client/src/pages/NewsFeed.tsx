import { useState, useEffect, useCallback } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Loader2, Filter, BookOpen, Clock, Sparkles, CheckCircle, ArrowUpDown, TrendingUp, Calendar, Quote, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { NewsItem } from "@shared/schema";
import { PAPER_CATEGORIES } from "@shared/schema";

const COMPANIES = ["All", "Meta", "Google", "Netflix", "Pinterest", "Kuaishou", "Alibaba", "Amazon", "Spotify", "ByteDance", "LinkedIn", "YouTube", "Academic", "Multiple Contributors"];
const SOURCE_TYPES = ["All", "blog", "conference", "workshop", "arxiv", "community"];
const CATEGORIES = ["All", ...PAPER_CATEGORIES];

function formatRefreshDate(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffDays < 1) return "today";
  if (diffDays === 1) return "yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 14) return "1 week ago";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
}

type SortOption = "date" | "impact" | "citations";

export default function NewsFeed() {
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  
  const initialSort = (params.get("sort") as SortOption) || "date";
  const initialCompany = params.get("company") || "All";
  const initialSource = params.get("source") || "All";
  const initialCategory = params.get("category") || "All";
  
  const [selectedCompany, setSelectedCompany] = useState(initialCompany);
  const [selectedSource, setSelectedSource] = useState(initialSource);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<SortOption>(initialSort);
  
  useEffect(() => {
    const urlSort = (params.get("sort") as SortOption) || "date";
    const urlCompany = params.get("company") || "All";
    const urlSource = params.get("source") || "All";
    const urlCategory = params.get("category") || "All";
    
    if (urlSort !== sortBy) setSortBy(urlSort);
    if (urlCompany !== selectedCompany) setSelectedCompany(urlCompany);
    if (urlSource !== selectedSource) setSelectedSource(urlSource);
    if (urlCategory !== selectedCategory) setSelectedCategory(urlCategory);
  }, [searchString]);
  
  const updateUrl = useCallback((sort: SortOption, company: string, source: string, category: string) => {
    const newParams = new URLSearchParams();
    if (sort !== "date") newParams.set("sort", sort);
    if (company !== "All") newParams.set("company", company);
    if (source !== "All") newParams.set("source", source);
    if (category !== "All") newParams.set("category", category);
    const queryString = newParams.toString();
    setLocation(`/news${queryString ? `?${queryString}` : ""}`, { replace: true });
  }, [setLocation]);
  
  const handleSortChange = (value: SortOption) => {
    setSortBy(value);
    updateUrl(value, selectedCompany, selectedSource, selectedCategory);
  };
  
  const handleCompanyChange = (value: string) => {
    setSelectedCompany(value);
    updateUrl(sortBy, value, selectedSource, selectedCategory);
  };
  
  const handleSourceChange = (value: string) => {
    setSelectedSource(value);
    updateUrl(sortBy, selectedCompany, value, selectedCategory);
  };
  
  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    updateUrl(sortBy, selectedCompany, selectedSource, value);
  };

  const { data: news, isLoading } = useQuery<NewsItem[]>({
    queryKey: ["/api/news"],
  });

  const { data: lastRefreshedData } = useQuery<{ lastRefreshed: string | null }>({
    queryKey: ["/api/news/last-refreshed"],
  });

  const lastRefreshed = lastRefreshedData?.lastRefreshed 
    ? new Date(lastRefreshedData.lastRefreshed) 
    : null;

  const filteredAndSortedNews = news
    ?.filter((item) => {
      const matchesCompany = selectedCompany === "All" || item.company === selectedCompany;
      const matchesSource = selectedSource === "All" || item.sourceType === selectedSource;
      const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
      return matchesCompany && matchesSource && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === "impact") {
        const scoreA = a.businessImpactScore ?? -1;
        const scoreB = b.businessImpactScore ?? -1;
        return scoreB - scoreA;
      }
      if (sortBy === "citations") {
        const citationsA = a.citations ?? -1;
        const citationsB = b.citations ?? -1;
        return citationsB - citationsA;
      }
      const dateA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const dateB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return dateB - dateA;
    }) || [];

  const getSourceBadgeVariant = (sourceType: string) => {
    switch (sourceType) {
      case "blog": return "secondary";
      case "conference": return "default";
      case "workshop": return "outline";
      case "arxiv": return "secondary";
      case "community": return "default";
      default: return "secondary";
    }
  };
  
  const formatSourceType = (sourceType: string) => {
    if (sourceType === "community") return "Community Upload";
    return sourceType;
  };

  const getCompanyColor = (company: string) => {
    const colors: Record<string, string> = {
      "Meta": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
      "Google": "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
      "Netflix": "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
      "Pinterest": "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300",
      "Kuaishou": "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
      "Alibaba": "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
      "Amazon": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
      "Spotify": "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
      "ByteDance": "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300",
      "LinkedIn": "bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300",
      "YouTube": "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
      "Academic": "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
    };
    return colors[company] || "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300";
  };

  if (isLoading) {
    return (
      <div className="h-[80vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Refresh */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">Research News Feed</h1>
            <p className="text-muted-foreground mt-1">
              Curated ML and research papers from top tech companies
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground" data-testid="text-last-refreshed">
            <Clock className="w-4 h-4" />
            <span>Last updated: {lastRefreshed ? formatRefreshDate(lastRefreshed) : "Never"}</span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 p-4 bg-card border border-border rounded-xl">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Filter className="w-4 h-4" />
            <span className="font-medium">Filters:</span>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <span className="text-xs text-muted-foreground self-center">Company:</span>
            {COMPANIES.map((company) => (
              <Button
                key={company}
                size="sm"
                variant={selectedCompany === company ? "default" : "outline"}
                onClick={() => handleCompanyChange(company)}
                className="text-xs"
                data-testid={`filter-company-${company.toLowerCase()}`}
              >
                {company}
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="text-xs text-muted-foreground self-center">Source:</span>
            {SOURCE_TYPES.map((source) => (
              <Button
                key={source}
                size="sm"
                variant={selectedSource === source ? "default" : "outline"}
                onClick={() => handleSourceChange(source)}
                className="text-xs capitalize"
                data-testid={`filter-source-${source.toLowerCase()}`}
              >
                {source === "community" ? "Community Upload" : source}
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Category:</span>
            <Select value={selectedCategory} onValueChange={handleCategoryChange}>
              <SelectTrigger className="w-[200px]" data-testid="select-category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat} data-testid={`category-${cat.toLowerCase().replace(/\s+/g, "-")}`}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Sort:</span>
            <Select value={sortBy} onValueChange={(value) => handleSortChange(value as SortOption)}>
              <SelectTrigger className="w-[160px]" data-testid="select-sort">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date" data-testid="sort-date">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Date Published</span>
                  </div>
                </SelectItem>
                <SelectItem value="impact" data-testid="sort-impact">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    <span>Business Impact</span>
                  </div>
                </SelectItem>
                <SelectItem value="citations" data-testid="sort-citations">
                  <div className="flex items-center gap-2">
                    <Quote className="w-4 h-4" />
                    <span>Citations</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* News List */}
      {filteredAndSortedNews.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-4">
            <BookOpen className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium">No papers found</h3>
          <p className="text-muted-foreground mt-2 max-w-md">
            {news?.length === 0 
              ? "The news feed is being populated with curated papers. Check back soon!"
              : "Try adjusting your filters to see more papers."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredAndSortedNews.map((item) => (
            <Card key={item.id} className="group hover-elevate transition-all" data-testid={`news-item-${item.id}`}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${getCompanyColor(item.company)}`}>
                        {item.company}
                      </span>
                      {item.category && item.category !== "Other" && (
                        <Badge variant="secondary" className="text-xs">
                          <Tag className="w-3 h-3 mr-1" />
                          {item.category}
                        </Badge>
                      )}
                      <Badge variant={getSourceBadgeVariant(item.sourceType)} className="text-xs capitalize">
                        {formatSourceType(item.sourceType)}
                      </Badge>
                      {item.venue && (
                        <Badge variant="outline" className="text-xs">
                          {item.venue} {item.year}
                        </Badge>
                      )}
                      {item.citations !== null && item.citations !== undefined && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground" data-testid={`citations-${item.id}`}>
                          <Quote className="w-3 h-3" />
                          {item.citations.toLocaleString()} citations
                        </span>
                      )}
                      {item.analysisStatus === "completed" && (
                        <Badge variant="secondary" className="text-xs">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Analyzed
                        </Badge>
                      )}
                    </div>
                    <h3 className="font-serif font-bold text-lg text-foreground leading-tight group-hover:text-primary transition-colors">
                      <Link 
                        href={`/news/${item.slug}`}
                        className="hover:underline"
                        data-testid={`link-paper-${item.id}`}
                      >
                        {item.title}
                      </Link>
                    </h3>
                    {item.authors && item.authors.length > 0 && (
                      <p className="text-sm text-muted-foreground">
                        {item.authors.slice(0, 5).join(", ")}
                        {item.authors.length > 5 && ` +${item.authors.length - 5} more`}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/news/${item.slug}`}>
                      <Button size="sm" variant="ghost" data-testid={`button-view-${item.id}`}>
                        <Sparkles className="w-4 h-4 mr-1" />
                        View
                      </Button>
                    </Link>
                    <a 
                      href={item.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button size="icon" variant="outline" data-testid={`button-external-${item.id}`}>
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </a>
                  </div>
                </div>
              </CardHeader>
              {item.summary && (
                <CardContent className="pt-0">
                  <p className="text-sm text-foreground/80 leading-relaxed line-clamp-3">
                    {item.summary}
                  </p>
                </CardContent>
              )}
              {item.tags && item.tags.length > 0 && (
                <CardContent className="pt-0 pb-4">
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((tag, i) => (
                      <span 
                        key={i} 
                        className="text-xs px-2 py-0.5 bg-secondary text-secondary-foreground rounded-md"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
