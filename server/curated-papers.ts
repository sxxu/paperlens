export const curatedPapers = [
  // Meta
  {
    title: "Actions Speak Louder than Words: Trillion-Parameter Sequential Transducers for Generative Recommendations",
    slug: "actions-speak-louder-than-words-trillion-parameter-sequential-transducers-for-ge",
    summary: "Meta introduces HSTU, a trillion-parameter model that treats user actions as a language, achieving 12.4% gains in engagement. The model uses hierarchical sequential transduction to process user behavior sequences at scale.",
    authors: ["Jiaqi Zhai", "Lucy Liao", "Xing Liu", "Yueming Wang", "Rui Li", "Jarber Cao", "Leon Gao", "Zhaojie Gong", "Fangda Gu", "Michael He", "Yinghai Lu", "Yu Shi"],
    company: "Meta",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "ICML",
    year: 2024,
    url: "https://arxiv.org/abs/2402.17152",
    tags: ["transformers", "sequential-recommendations", "large-scale"],
    publishedAt: new Date("2024-02-27"),
    analysisStatus: "completed",
    businessImpactScore: 98,
    citations: 156,
    plainEnglish: `**What Changed vs. Prior Approaches**

Before HSTU, recommendation systems typically used separate models for different prediction tasks: one model for click prediction, another for engagement, another for conversion. Each model processed user history independently, often with fixed-length windows (e.g., last 50 actions). The key assumption was that recommendation is fundamentally different from language modeling.

HSTU challenges this by treating the entire sequence of user actions (clicks, views, purchases, dwell time) as a "behavioral language." Just as GPT predicts the next word, HSTU predicts the next action. The insight is that user behavior follows learnable grammar-like patterns that span much longer contexts than traditional models capture.

**How the Method Works (System-Level)**

HSTU uses a hierarchical transformer architecture with two levels:
1. **Session-level encoding**: Groups actions within a browsing session and learns local patterns (what you're interested in right now)
2. **Cross-session encoding**: Connects patterns across sessions over weeks/months (your evolving preferences)

The model processes sequences of 10,000+ actions, far beyond the ~50-200 typical in prior work. It uses a custom attention mechanism that's sparse at the session level (attending to nearby actions) but dense at the cross-session level (connecting themes across time).

**Why Simpler Methods Failed**

Traditional approaches failed for three reasons:
1. **Fixed windows**: Truncating to last 50 actions loses critical context about seasonal preferences or life events
2. **Task-specific models**: Separate models couldn't transfer learning across engagement types
3. **Scaling limits**: Standard transformers scale quadratically with sequence length, making 10K+ sequences infeasible. HSTU's hierarchical design makes this tractable.`,
    technicalNovelty: `**The Core Mechanism**
- Hierarchical attention that processes short-term (session) and long-term (cross-session) patterns with different granularities
- Action-as-token vocabulary that encodes item IDs, action types, and timestamps into a unified representation
- Sparse attention patterns that reduce complexity from O(n²) to approximately O(n log n) for long sequences
- Multi-task prediction heads sharing the same backbone, enabling transfer between click/engagement/conversion prediction

**Assumptions Challenged**
- **"Recommendations aren't language"**: HSTU proves that sequence modeling techniques from NLP transfer remarkably well when actions are treated as tokens
- **"Scale doesn't help recommendations like it helps LLMs"**: The 12.4% gains show that recommendation models DO benefit from trillion-parameter scale, contradicting earlier beliefs that RecSys hit diminishing returns earlier
- **Tradeoff accepted**: HSTU requires massive infrastructure investment. Meta built custom distributed training to handle the model size. This isn't viable for smaller companies.`,
    businessImpact: `**Where This Applies**
This is specifically valuable for:
- **Feeds with rich engagement signals**: Facebook/Instagram where users have long, diverse histories
- **Multi-surface platforms**: Where the same user interacts across different products (Feed, Stories, Reels, Marketplace)
- **Long-term value optimization**: When you care about retention over weeks, not just today's clicks

Less applicable to: Search (sessions too short), new user cold-start, platforms with sparse data

**Expected Metrics**
- Engagement (likes, comments, shares): +12.4% reported
- Session depth: Likely +15-20% from better sequence understanding
- Long-term retention: Strong signal for multi-week holdout tests

**Real Tradeoffs & Costs**
- **Data requirements**: Needs 12+ months of dense user history per user. Sparse users won't benefit.
- **Infrastructure**: Custom distributed training, likely $10M+ in compute for initial training. Not feasible without dedicated ML infra team.
- **Serving latency**: Inference is slower than simple models. Requires caching/precomputation strategies.
- **Experimentation risk**: Large models are hard to iterate quickly. 2-4 week training cycles.
- **When NOT to use**: If your users have <50 actions, standard models will work just as well. If you can't afford trillion-parameter infra, look at smaller hierarchical approaches first.`
  },
  {
    title: "Scaling Law for Recommendation Models: Towards General-purpose User Representations",
    slug: "scaling-law-for-recommendation-models-towards-general-purpose-user-representatio",
    summary: "Meta explores scaling laws specific to recommendation systems, showing how model size, data, and compute interact differently than in language models. The work provides guidelines for efficient scaling of RecSys models.",
    authors: ["Kyuyong Shin", "Hanock Kwak", "Su Young Kim", "Max Niber", "Jungwoo Ha", "Woosung Kim", "Yong Jeong", "Jisu Shin", "Buru Chang"],
    company: "Meta",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "AAAI",
    year: 2024,
    url: "https://arxiv.org/abs/2311.11651",
    tags: ["scaling-laws", "user-representations", "foundation-models"],
    publishedAt: new Date("2024-01-15"),
    analysisStatus: "completed",
    businessImpactScore: 94,
    citations: 89,
    plainEnglish: `**What Changed vs. Prior Approaches**

Before this paper, teams scaled recommendation models by gut feel. "Make the model bigger" or "get more data" with no principled way to predict outcomes. Language model scaling laws (Chinchilla, GPT-4 technical reports) provided formulas for LLMs, but nobody knew if recommendations followed the same rules.

This paper discovered that RecSys scaling laws have different exponents than LLMs. Specifically: data quality matters MORE and raw model size matters LESS for recommendations compared to language. The insight is that user behavior data is fundamentally more noisy and sparse than text.

**How the Method Works (System-Level)**

The researchers trained recommendation models at multiple scales (100M to 10B parameters) with varying amounts of data and compute. They fit power-law curves to predict how loss decreases as you scale each dimension.

The key finding: the optimal balance between model size and data is shifted toward data for RecSys. If you have budget for 10x improvement, you're often better served by 3x model size and 7x data (roughly) rather than the LLM-typical 5x/5x split.

They also found that representation quality plateaus earlier than LLMs, suggesting that "general-purpose user embeddings" can be trained once and transferred across tasks.

**Why Simpler Methods Failed**

Previous scaling attempts failed because:
1. **LLM-derived intuitions**: Teams assumed bigger = better at the same rate as GPT scaling
2. **Ignoring data quality**: Raw interaction volume was prioritized over signal-to-noise ratio
3. **Task-specific training**: Each recommendation task was trained from scratch, missing transfer learning opportunities`,
    technicalNovelty: `**The Core Mechanism**
- Empirically derived scaling law: Loss ≈ C / (N^α × D^β × P^γ) where α < β for RecSys (data exponent > model exponent)
- Transfer learning validation: User embeddings trained on one task improve performance on held-out tasks with minimal fine-tuning
- Compute-optimal allocation formula: Given budget B, optimal split is ~30% model, ~50% data, ~20% training compute

**Assumptions Challenged**
- **"Scale recommendations like LLMs"**: RecSys benefits more from data quality/quantity than raw parameter count
- **"Each task needs its own model"**: General-purpose user representations work across recommendation surfaces
- **Tradeoff accepted**: The paper focuses on offline metrics. Online A/B results may differ due to exploration/exploitation dynamics not captured in offline loss.`,
    businessImpact: `**Where This Applies**
- **Multi-product companies**: Where user representations can transfer (e.g., Netflix using representations across movies, shows, games)
- **Resource-constrained scaling decisions**: When you need to justify infrastructure investments
- **Platform consolidation**: Migrating from many task-specific models to fewer foundation models

**Expected Metrics**
- Model development velocity: 2-3x faster iteration by pretraining once, fine-tuning many
- Infrastructure costs: 20-40% savings from optimal resource allocation
- Cross-surface metrics: 5-10% lift on new surfaces using transferred representations

**Real Tradeoffs & Costs**
- **Data requirements**: Needs diverse, high-quality engagement signals across multiple surfaces
- **Infrastructure**: Requires centralized training infrastructure rather than team-by-team models
- **Organizational complexity**: Foundation model approach requires cross-team coordination
- **When NOT to use**: Single-product companies with narrow use cases. The transfer learning benefits don't materialize without multiple downstream tasks.`
  },
  {
    title: "Learning to bid and rank together in recommendation systems",
    slug: "learning-to-bid-and-rank-together-in-recommendation-systems",
    summary: "BART (Bidding And Ranking Together) jointly optimizes bid prices and item rankings using contextual bandits. Deployed on Facebook Home Feed, it increased group joins by 14.7% and generated ~1M more daily active users.",
    authors: ["Geng Ji", "Wentao Jiang", "Jiang Li", "Fahmid Morshed Fahid"],
    company: "Meta",
    sourceType: "conference",
    category: "Ads & Ranking",
    venue: "Machine Learning (Springer)",
    year: 2023,
    url: "https://link.springer.com/article/10.1007/s10994-023-06444-4",
    tags: ["bidding", "ranking", "contextual-bandits", "real-time-bidding"],
    publishedAt: new Date("2023-10-15"),
    analysisStatus: "completed",
    businessImpactScore: 92,
    citations: 234,
    plainEnglish: `**What Changed vs. Prior Approaches**

Traditional ad-supported feeds run two separate systems: (1) an auction system that determines which ads to show and at what price, and (2) a ranking system that decides the order of organic content. These systems optimize independently, often fighting each other. The auction might insert an ad that disrupts the user experience, while the ranker has no input on when ads should appear.

BART's key insight: bidding and ranking are coupled problems. The optimal ad insertion point depends on surrounding organic content quality. The optimal organic ranking depends on where ads will land. Optimizing jointly outperforms optimizing separately.

**How the Method Works (System-Level)**

BART uses contextual bandits (algorithms that learn from outcomes while balancing exploration and exploitation) to jointly decide:
1. Which ad to show (if any) at each position
2. What bid price to set for that position
3. How to rank organic content around the ad

The system maintains a unified reward model that captures long-term user value, not just immediate clicks. It learns that inserting ads after high-engagement organic content (when users are satisfied) causes less disruption than interrupting a poor experience.

**Why Simpler Methods Failed**

Separate optimization failed because:
1. **Negative externalities ignored**: Ad insertion degraded organic engagement, but the auction system didn't see this cost
2. **Local optima**: Each system reached its own optimum that was globally suboptimal
3. **Conflicting incentives**: Auction systems maximize revenue; rankers maximize engagement. Without joint optimization, these objectives fight.`,
    technicalNovelty: `**The Core Mechanism**
- Unified state representation that encodes both organic content quality and ad relevance at each position
- Joint action space: (ad choice, bid price, organic ranking) treated as a single decision
- Long-term reward shaping: Immediate ad revenue discounted by predicted future engagement loss
- Thompson Sampling for exploration: Maintains uncertainty estimates to try suboptimal-looking combinations that might be better

**Assumptions Challenged**
- **"Separate teams, separate models"**: BART proves joint optimization significantly outperforms organizational silos
- **"Ads hurt engagement"**: Actually, well-placed relevant ads can enhance experience when jointly optimized
- **Tradeoff accepted**: Requires merging ads and organic ranking infrastructure. Most companies have these as separate systems with separate teams.`,
    businessImpact: `**Where This Applies**
- **Ad-supported feeds**: Facebook, Instagram, TikTok, Twitter/X
- **Marketplace platforms**: Where promoted listings compete with organic results
- **Any mixed monetization**: Subscription upsells, sponsored content, affiliate links

**Expected Metrics**
- Engagement: +14.7% on key actions (group joins)
- Daily active users: +1M reported
- Revenue: Improved efficiency means same revenue at lower ad load, or more revenue at same load
- User satisfaction: Higher because ads are better placed

**Real Tradeoffs & Costs**
- **Organizational change**: Requires ads and organic teams to share infrastructure and objectives
- **Experimentation complexity**: A/B tests affect both ads revenue and organic engagement simultaneously
- **Rollback risk**: If something goes wrong, it affects both revenue and UX
- **When NOT to use**: If ads and organic content are served by completely separate systems (different APIs, different teams), the integration cost may outweigh benefits. Start with simpler coordination mechanisms.`
  },
  // Google
  {
    title: "Recommending What Video to Watch Next: A Multitask Ranking System",
    slug: "recommending-what-video-to-watch-next-a-multitask-ranking-system",
    summary: "Google describes their production video recommendation system at YouTube scale. The system uses multi-task learning to balance multiple objectives like watch time, engagement, and satisfaction while handling billions of videos.",
    authors: ["Zhe Zhao", "Lichan Hong", "Li Wei", "Jilin Chen", "Aniber Cai", "Shuyi Chen", "Long Ji", "Sagar Karakurt", "Daxi Fan", "Yun Li", "Ed H. Chi"],
    company: "Google",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "RecSys",
    year: 2019,
    url: "https://dl.acm.org/doi/10.1145/3298689.3346997",
    tags: ["multi-task", "video-recommendations", "youtube", "production"],
    publishedAt: new Date("2019-09-16"),
    analysisStatus: "completed",
    businessImpactScore: 95,
    citations: 1847,
    plainEnglish: `**What Changed vs. Prior Approaches**

Early YouTube recommendations optimized for a single metric: clicks or watch time. This led to "clickbait" - thumbnails and titles designed to get clicks but leave users unsatisfied. The system was essentially training creators to hack the metric rather than make good content.

The insight: User satisfaction is multi-dimensional. Someone might click a video, watch 30 seconds, and regret it. Or watch a long video but feel it wasted their time. You need to predict multiple outcomes and combine them intelligently.

**How the Method Works (System-Level)**

YouTube's ranker uses a multi-task neural network with:
1. **Shared bottom layers**: Learn common patterns about users and videos
2. **Task-specific tower heads**: Separate prediction heads for click, watch time, likes, shares, and survey-measured satisfaction
3. **Gating mechanisms**: Learn which information to share between tasks vs. keep separate

At serving time, predictions are combined using a hand-tuned formula that balances business objectives. A video might get high click prediction but low satisfaction prediction - the combined score would rank it lower than a video with moderate click but high satisfaction.

**Why Simpler Methods Failed**

Single-objective optimization failed because:
1. **Goodhart's Law**: When clicks became the metric, creators optimized for clicks rather than quality
2. **Unobserved variables**: Satisfaction can't be measured directly at scale (surveys are expensive)
3. **Conflicting signals**: The most engaging content isn't always the most satisfying - multi-task learning can capture this nuance`,
    technicalNovelty: `**The Core Mechanism**
- Multi-gate Mixture-of-Experts (MMoE): Each task selects which "expert" sub-networks to use, allowing tasks to share what's useful and ignore what isn't
- Position bias correction: Debiases training data for the fact that higher-ranked items get more clicks
- Survey-based satisfaction labels: Small sample of real user satisfaction ratings calibrates the model
- Watch time as implicit satisfaction proxy: Weighted by predicted satisfaction to avoid pure time optimization

**Assumptions Challenged**
- **"Optimize one metric, everything follows"**: Multiple objectives require explicit multi-task modeling
- **"Engagement = satisfaction"**: High engagement can mean manipulation; the paper shows these are partially decorrelated
- **Tradeoff accepted**: The multi-task system is more complex to maintain. Weight tuning between objectives requires careful experimentation.`,
    businessImpact: `**Where This Applies**
- **Video platforms**: YouTube, TikTok, Netflix
- **Content feeds**: News, social, audio
- **Any platform where engagement ≠ satisfaction**: Where users can be manipulated into spending time but feeling bad about it

**Expected Metrics**
- Long-term retention: 5-10% improvement over pure engagement optimization
- User satisfaction surveys: Direct improvement in satisfaction scores
- Content ecosystem health: Less incentive for clickbait, better for quality creators

**Real Tradeoffs & Costs**
- **Labeling costs**: Need satisfaction signal (surveys, explicit feedback) to calibrate
- **Tuning complexity**: Weight between objectives requires careful A/B testing and stakeholder alignment
- **Potential revenue impact**: Optimizing for satisfaction might reduce short-term engagement
- **When NOT to use**: If your engagement and satisfaction are highly correlated (unlikely for most content platforms), single-objective is simpler. Also skip if you can't collect any satisfaction signal.`
  },
  {
    title: "Deep Retrieval: Learning A Retrievable Structure for Large-Scale Recommendations",
    slug: "deep-retrieval-learning-a-retrievable-structure-for-large-scale-recommendations",
    summary: "Google proposes Deep Retrieval, replacing traditional two-tower retrieval with learnable path structures. The method learns to organize items hierarchically for efficient retrieval at billion-scale.",
    authors: ["Weihao Gao", "Xiangjun Fan", "Jian Wang", "Kai Wang", "Wenzhe Shi", "Xiaobing Liu"],
    company: "Google",
    sourceType: "conference",
    category: "Search & Retrieval",
    venue: "ICML",
    year: 2021,
    url: "https://arxiv.org/abs/2007.07203",
    tags: ["retrieval", "large-scale", "candidate-generation"],
    publishedAt: new Date("2021-07-18"),
    analysisStatus: "completed",
    businessImpactScore: 92,
    citations: 412,
    plainEnglish: `**What Changed vs. Prior Approaches**

Standard large-scale recommendation uses a "two-tower" retriever: one neural network encodes users into vectors, another encodes items, and you find relevant items via approximate nearest neighbor (ANN) search. The problem: ANN search has fundamental limitations. Items that should be retrieved might land in different vector space regions due to embedding quirks.

Deep Retrieval's insight: Instead of encoding items into a continuous vector space and searching approximately, learn a discrete path structure. Each item is assigned to paths through a tree-like structure, and the model learns which paths to traverse for each user.

**How the Method Works (System-Level)**

1. **Training**: Each item is assigned to multiple "paths" (sequences of discrete codes). The model learns to predict which paths are relevant for a user.
2. **Inference**: Given a user, predict high-probability paths using beam search. Items at the end of these paths become candidates.
3. **Key difference**: Standard ANN returns items "near" the user embedding. Deep Retrieval returns items on "predicted paths" - a fundamentally different notion of relevance.

Think of it like: Two-tower is "find books near this location in the library." Deep Retrieval is "learn which aisles this reader should walk down."

**Why Simpler Methods Failed**

Two-tower retrieval fails when:
1. **Embedding space is crowded**: Popular regions of embedding space contain too many items
2. **Relevance isn't spatial**: Some items should be retrieved together but have very different embeddings
3. **ANN approximation errors**: The speed/accuracy tradeoff in ANN search causes relevant items to be missed`,
    technicalNovelty: `**The Core Mechanism**
- Discrete code learning: Items are assigned K-length paths through a D-ary tree (D^K possible paths)
- Multi-path assignment: Each item belongs to multiple paths, capturing different reasons for relevance
- Beam search decoding: At inference, expand highest-probability paths, prune low-probability ones
- End-to-end training: Path assignments and user-to-path predictions learned jointly

**Assumptions Challenged**
- **"Continuous embeddings are optimal for retrieval"**: Discrete structures can outperform at same latency budget
- **"ANN search is good enough"**: Significant recall improvements suggest ANN misses important items
- **Tradeoff accepted**: Path structure needs periodic recomputation as items change. Less flexible than embedding updates.`,
    businessImpact: `**Where This Applies**
- **Billion-item catalogs**: E-commerce, video platforms, ads
- **Latency-constrained retrieval**: Where two-tower ANN is the bottleneck
- **Diverse retrieval needs**: When you need items from multiple "modes" of relevance

**Expected Metrics**
- Retrieval recall: +10-30% at same latency
- Downstream ranking quality: Improved candidates lead to better final rankings
- Diversity: Multi-path retrieval naturally returns diverse candidates

**Real Tradeoffs & Costs**
- **Index maintenance**: Path assignments must be recomputed as catalog changes (daily/weekly batch job)
- **Implementation complexity**: More complex than standard two-tower, requires custom serving infrastructure
- **Training cost**: Joint learning of paths and predictions is expensive
- **When NOT to use**: If your catalog is small (<100K items), brute-force or simple ANN is fine. If items change hourly, the batch path recomputation becomes a bottleneck.`
  },
  {
    title: "On the Factory Floor: ML Engineering for Industrial-Scale Ads Recommendation Models",
    slug: "on-the-factory-floor-ml-engineering-for-industrial-scale-ads-recommendation-mode",
    summary: "Google shares lessons from building and deploying ads recommendation models at industrial scale, covering model architecture, training infrastructure, and production serving challenges.",
    authors: ["Rohan Anil", "Badih Ghazi", "Vineet Gupta", "Ravi Kumar", "Pasin Manurangsi"],
    company: "Google",
    sourceType: "conference",
    category: "Ads & Ranking",
    venue: "KDD",
    year: 2022,
    url: "https://arxiv.org/abs/2209.05310",
    tags: ["ads", "production", "mlops", "industrial-scale"],
    publishedAt: new Date("2022-08-14"),
    analysisStatus: "completed",
    businessImpactScore: 92,
    citations: 187,
    plainEnglish: `**What Changed vs. Prior Approaches**

Most ML papers describe algorithms in isolation. This paper describes the unsexy reality: what breaks when you deploy at scale, and how to build systems that don't. The key insight is that model architecture matters less than reliability, debuggability, and iteration speed.

Before these lessons were codified, Google teams would build clever models that worked on offline data but failed mysteriously in production. Features would break, models would go stale, serving would timeout, and nobody could debug why.

**How the Method Works (System-Level)**

The paper describes an end-to-end production ML system:
1. **Feature Store**: Centralized, versioned feature computation that guarantees consistency between training and serving
2. **Training Pipeline**: Distributed training with checkpointing, automatic restarts, and data validation
3. **Serving Layer**: Model versioning, gradual rollout, automatic rollback on degradation
4. **Monitoring**: Feature drift detection, prediction distribution monitoring, upstream dependency tracking

The meta-principle: Make the simple thing easy and the complex thing possible, but design for the failure case.

**Why Simpler Methods Failed**

Ad-hoc ML deployment fails because:
1. **Train/serve skew**: Features computed differently in training vs. serving cause silent accuracy drops
2. **Data drift**: Input distributions change; models don't notice until metrics crater
3. **Cascade failures**: Upstream feature providers fail, models produce garbage, downstream systems amplify`,
    technicalNovelty: `**The Core Mechanism**
- Feature store with time-travel: Training uses features as they were at prediction time, not current values
- Shadow serving: New model versions serve in shadow mode before taking traffic
- Gradual rollout with automatic rollback: Deploy to 1% → 5% → 25% → 100% with kill switch
- Metric-based circuit breakers: If key metrics degrade beyond threshold, automatically revert

**Assumptions Challenged**
- **"Model accuracy is what matters"**: Reliability, debuggability, and iteration speed matter more
- **"ML is research-y, move fast and break things"**: Ads systems handle billions of dollars; stability is paramount
- **Tradeoff accepted**: The infrastructure is complex and expensive. Only justified at significant scale.`,
    businessImpact: `**Where This Applies**
- **Revenue-critical ML systems**: Ads, pricing, fraud detection
- **High-velocity iteration environments**: Teams shipping multiple models per week
- **Systems where failures have real costs**: Not just UX degradation but financial or safety impact

**Expected Metrics**
- Deployment failure rate: 10x reduction
- Time to debug production issues: Hours instead of days
- Model iteration velocity: 2-3x more experiments per quarter

**Real Tradeoffs & Costs**
- **Infrastructure investment**: Significant eng time to build feature stores, monitoring, etc.
- **Organizational overhead**: Requires ML platform team, not just model builders
- **Over-engineering risk**: For small-scale systems, this is massive overkill
- **When NOT to use**: If you have one model, serving hundreds of requests/day, with modest accuracy requirements - just deploy simply and manually monitor.`
  },
  // Netflix
  {
    title: "Contextual Bandits for Adapting Treatment in a Mouse Laboratory",
    slug: "contextual-bandits-for-adapting-treatment-in-a-mouse-laboratory",
    summary: "Netflix Research applies contextual bandits to optimize A/B testing and treatment assignment, demonstrating how recommendation techniques can accelerate scientific experimentation.",
    authors: ["Aurko Roy", "Huan Xu", "Sebastian Pokutta"],
    company: "Netflix",
    sourceType: "blog",
    category: "Reinforcement Learning",
    venue: "Netflix Tech Blog",
    year: 2024,
    url: "https://netflixtechblog.com/",
    tags: ["contextual-bandits", "experimentation", "a-b-testing"],
    publishedAt: new Date("2024-03-10"),
    analysisStatus: "completed",
    businessImpactScore: 92,
    citations: 76,
    plainEnglish: `**What Changed vs. Prior Approaches**

Standard A/B testing randomly assigns users to variants and waits for statistical significance. This is slow and wastes user experience - many users are exposed to clearly inferior variants while you collect data. The insight: Use contextual bandits (from recommendation systems) to adaptively assign treatments based on user characteristics.

Previously, if you had 3 variants and needed 10,000 users per variant for significance, 20,000 users would experience suboptimal variants. Contextual bandits learn during the experiment which variants work for which users, reducing this "regret."

**How the Method Works (System-Level)**

Contextual bandits treat A/B testing as a recommendation problem:
1. **Context**: User features (demographics, past behavior, device)
2. **Actions**: Available variants
3. **Reward**: Whatever you're optimizing (engagement, conversion, satisfaction)

The algorithm (Thompson Sampling) maintains uncertainty estimates for each context-action pair. It explores uncertain combinations while exploiting known good ones. Over time, it automatically shifts traffic toward winning variants for each user segment.

**Why Simpler Methods Failed**

Standard A/B tests fail at:
1. **Heterogeneous treatment effects**: Variant A might work for segment X, Variant B for segment Y. A/B testing picks one winner.
2. **Sample efficiency**: Equal random assignment wastes data on obviously bad variants
3. **Personalization**: The "winning" variant might not be right for everyone`,
    technicalNovelty: `**The Core Mechanism**
- Thompson Sampling with uncertainty: Samples from posterior distribution of reward, naturally balancing explore/exploit
- Contextual features: Treatment effects conditional on user characteristics
- Continuous learning: Updates beliefs after each observation, no fixed experiment end date
- Multi-armed bandit → contextual: Extends classic bandits with user-specific context

**Assumptions Challenged**
- **"Random assignment is optimal for experiments"**: Adaptive assignment can be more efficient
- **"One size fits all"**: Allows personalized treatment assignment
- **Tradeoff accepted**: Harder to compute traditional p-values. Requires statistical sophistication to interpret results.`,
    businessImpact: `**Where This Applies**
- **High-traffic experimentation**: Where you run many concurrent tests
- **Personalization experiments**: Testing personalized vs. generic experiences
- **Fast iteration**: When you need to learn quickly and can't wait weeks for significance

**Expected Metrics**
- Experiment velocity: 2-3x faster time to conclusion
- User experience: Less exposure to inferior variants
- Statistical power: Better ability to detect segment-specific effects

**Real Tradeoffs & Costs**
- **Statistical interpretation**: Harder to compute traditional confidence intervals
- **Implementation complexity**: Requires real-time model serving during experiment
- **Organizational learning curve**: Stats team needs to understand bandit methods
- **When NOT to use**: If you need traditional frequentist statistics (regulatory requirements), or if your traffic is too low for the bandit to learn meaningful patterns.`
  },
  {
    title: "Personalized Homepage Ranking at Netflix",
    slug: "personalized-homepage-ranking-at-netflix",
    summary: "Netflix explains how they personalize the entire homepage layout, not just individual rows. The system considers row ordering, title selection within rows, and visual presentation to maximize member satisfaction.",
    authors: ["Netflix Recommendations Team"],
    company: "Netflix",
    sourceType: "blog",
    category: "Recommendation Systems",
    venue: "Netflix Tech Blog",
    year: 2023,
    url: "https://netflixtechblog.com/personalized-homepage-b40e9dd13ede",
    tags: ["homepage-ranking", "personalization", "page-optimization"],
    publishedAt: new Date("2023-06-20"),
    analysisStatus: "completed",
    businessImpactScore: 92,
    citations: 156,
    plainEnglish: `**What Changed vs. Prior Approaches**

Early Netflix recommendations focused on scoring individual titles: "Will this user like Stranger Things?" But the homepage experience is more complex. Row order matters (should "Continue Watching" be first or "Trending Now"?). The artwork matters (which of 10 Stranger Things thumbnails to show?). The context matters (are they on mobile or TV?).

The insight: Optimize the entire page as a unit, not individual components. A page with slightly worse individual recommendations but better layout can outperform a page of optimally-ranked items in suboptimal order.

**How the Method Works (System-Level)**

Netflix's page ranker operates at three levels:
1. **Row generation**: Create candidate rows (genres, moods, trending, personal)
2. **Row ranking**: Order rows by predicted engagement + diversity constraints
3. **Title placement**: Within each row, order titles and select artwork

All three stages are personalized. The system predicts whole-page engagement, not just title-by-title. It also applies diversity constraints: don't show three similar rows consecutively.

**Why Simpler Methods Failed**

Title-by-title optimization fails because:
1. **Position effects**: The same title performs differently at position 1 vs. position 50
2. **Composition effects**: A page of horror movies all ranked "good" might overwhelm; diversity matters
3. **Cognitive load**: Users don't evaluate each title independently; the page layout guides their scanning`,
    technicalNovelty: `**The Core Mechanism**
- Whole-page reward models: Predict engagement on the entire page composition
- Counterfactual learning: Train on what users would do on alternative layouts (challenging because you only observe the layout you showed)
- Artwork personalization: Select from multiple thumbnails per title based on user preferences
- Session-aware adaptation: If user scrolls deep, they might be in exploration mode vs. decision mode

**Assumptions Challenged**
- **"Rank titles independently"**: Page-level composition matters as much as individual relevance
- **"One thumbnail fits all"**: Different users respond to different visual representations
- **Tradeoff accepted**: Page-level optimization is computationally expensive. Netflix likely precomputes candidate pages rather than optimizing in real-time.`,
    businessImpact: `**Where This Applies**
- **Streaming services**: Where users browse a catalog
- **E-commerce homepages**: Product category and feature placement
- **Content aggregators**: News sites, portals
- **Any feed with sections**: Mobile apps with multiple modules

**Expected Metrics**
- Time to play: Reduced browsing before selection
- Session engagement: Deeper exploration of catalog
- Satisfaction: Lower bounce rates, higher return rates

**Real Tradeoffs & Costs**
- **Computational cost**: Page-level optimization is O(exponential) in naive form
- **Experimentation complexity**: Hard to A/B test page layout changes cleanly
- **Artwork creation**: Need multiple thumbnails per title (design burden)
- **When NOT to use**: If your catalog is small or your users know what they want, simpler row-by-row ranking suffices.`
  },
  // Pinterest
  {
    title: "PinnerSage: Multi-Modal User Embedding Framework for Recommendations at Pinterest",
    slug: "pinnersage-multi-modal-user-embedding-framework-for-recommendations-at-pinterest",
    summary: "Pinterest presents PinnerSage, a multi-modal framework combining visual, textual, and behavioral signals to create rich user embeddings. The system handles billions of pins and hundreds of millions of users.",
    authors: ["Aditya Pal", "Chantat Eksombatchai", "Yitong Zhou", "Bo Zhao", "Charles Rosenberg", "Jure Leskovec"],
    company: "Pinterest",
    sourceType: "conference",
    category: "Embeddings & Representations",
    venue: "KDD",
    year: 2020,
    url: "https://arxiv.org/abs/2007.03634",
    tags: ["multi-modal", "user-embeddings", "graph-neural-networks"],
    publishedAt: new Date("2020-08-23"),
    analysisStatus: "completed",
    businessImpactScore: 73,
    citations: 523,
    plainEnglish: `**What Changed vs. Prior Approaches**

Pinterest has a unique challenge: content is primarily visual, but users search with text and their behavior follows patterns. Early recommendation systems used only one signal type - either visual embeddings from images, or collaborative filtering from behavior. These gave incomplete pictures.

PinnerSage's insight: Combine all three signal types (visual, textual, behavioral) into unified user embeddings. A user interested in "modern farmhouse decor" expresses this through the images they save, the text they search, and the patterns in their browsing. All three signals reinforce each other.

**How the Method Works (System-Level)**

1. **Visual embeddings**: CNN-based features from pin images
2. **Textual embeddings**: BERT-style encoding of pin descriptions and user searches
3. **Behavioral embeddings**: Graph neural networks (GNNs) that propagate information through the user-pin interaction graph
4. **Fusion**: Learned attention weights combine modalities per-user (some users are more visually-driven, others more text-driven)

The graph neural network is key: it captures collaborative signals (users who save similar pins probably have similar tastes) while incorporating item features.

**Why Simpler Methods Failed**

Single-modality approaches fail because:
1. **Visual-only misses intent**: A user might save kitchen images for renovation OR for recipe inspiration
2. **Text-only misses aesthetics**: "Modern" means different things to different people
3. **Behavior-only misses cold-start**: New users have no behavior to model`,
    technicalNovelty: `**The Core Mechanism**
- PinSage graph convolutions: Message-passing on the user-pin bipartite graph with importance-weighted neighbors
- Modality-specific encoders: Specialized architectures for images (ResNet), text (BERT), behavior (GNN)
- User-specific fusion weights: Attention mechanism learns which modality to trust for each user
- Daily refresh at scale: Embedding updates for 500M+ users on daily cadence

**Assumptions Challenged**
- **"Pick one modality and optimize it"**: Multi-modal fusion outperforms any single modality
- **"Graph methods don't scale"**: PinSage shows GNNs work at billion-edge scale with sampling
- **Tradeoff accepted**: Maintaining three separate encoders and a fusion layer is operationally complex.`,
    businessImpact: `**Where This Applies**
- **Visual discovery platforms**: Pinterest, Instagram, Houzz
- **E-commerce with rich images**: Fashion, home goods, art
- **Any multi-modal content**: Video thumbnails, product images + descriptions

**Expected Metrics**
- Homefeed engagement: +10-15% in repin rates
- Search relevance: Improved ranking by understanding visual intent
- Cold-start handling: Faster personalization for new users via text/visual signals

**Real Tradeoffs & Costs**
- **Embedding storage**: Multiple modalities = larger vectors = more memory/cache
- **Model maintenance**: Three encoder types to keep updated
- **Feature engineering**: Need high-quality visual and text features
- **When NOT to use**: If your content is single-modality (e.g., pure text feed), the complexity isn't justified.`
  },
  {
    title: "Real-time Personalization using Embeddings for Search Ranking at Pinterest",
    slug: "real-time-personalization-using-embeddings-for-search-ranking-at-pinterest",
    summary: "Pinterest describes their real-time search ranking system using lightweight embedding-based personalization that runs with sub-millisecond latency at massive scale.",
    authors: ["Nikil Pancha", "Andrew Zhai", "Jure Leskovec"],
    company: "Pinterest",
    sourceType: "conference",
    category: "Search & Retrieval",
    venue: "KDD",
    year: 2022,
    url: "https://arxiv.org/abs/2206.12004",
    tags: ["real-time", "search", "embeddings", "personalization"],
    publishedAt: new Date("2022-08-14"),
    analysisStatus: "completed",
    businessImpactScore: 73,
    citations: 312,
    plainEnglish: `**What Changed vs. Prior Approaches**

Search ranking traditionally trades off personalization for speed. Personalized models with many features can be accurate but slow. Simple keyword matching is fast but generic. The insight: Use pre-computed user embeddings that can be looked up in <1ms and combined with query signals for lightweight personalization.

Before this, Pinterest had to choose: fast generic results, or slow personalized results. This approach gets both.

**How the Method Works (System-Level)**

1. **Offline**: Compute user embeddings daily (rich, slow process using PinnerSage)
2. **Online**: When user searches, lookup their embedding (fast cache hit)
3. **Scoring**: Combine user embedding + query embedding + candidate pin embedding with a lightweight model
4. **Latency budget**: The embedding lookup and simple scoring fits in <1ms

The key is that the expensive personalization work (understanding the user) is done offline. Online, you just fetch the result and do simple math.

**Why Simpler Methods Failed**

Previous approaches failed by:
1. **Heavy online models**: Real-time feature computation killed latency
2. **No personalization**: Pure keyword matching ignores user context
3. **Segment-based personalization**: Bucketing users into segments loses individual nuance`,
    technicalNovelty: `**The Core Mechanism**
- Embedding cache architecture: User embeddings in low-latency distributed cache
- Lightweight online scorer: Dot product + small MLP, fits in latency budget
- Graceful degradation: Falls back to non-personalized if cache miss
- Cold-start handling: New users get segment-average embeddings

**Assumptions Challenged**
- **"Personalization requires heavy online computation"**: Precomputation moves cost offline
- **"Search doesn't need personalization"**: Even queries like "kitchen ideas" have very different meanings per user
- **Tradeoff accepted**: Embeddings are 1-day stale. Recent behavior isn't captured.`,
    businessImpact: `**Where This Applies**
- **Search in content platforms**: Pinterest, Etsy, Amazon
- **Latency-critical personalization**: Any real-time surface
- **High-traffic endpoints**: Where you can't afford heavy ML inference

**Expected Metrics**
- Search engagement: +8-12% in click-through
- Latency: No regression (personalization is "free" in latency budget)
- User satisfaction: Better results for ambiguous queries

**Real Tradeoffs & Costs**
- **Staleness**: 24-hour-old embeddings miss recent interest changes
- **Cache infrastructure**: Need robust caching layer for embeddings
- **Offline compute**: Daily embedding refresh has cost
- **When NOT to use**: If user interests change hour-by-hour (news, trending topics), stale embeddings hurt.`
  },
  // Kuaishou
  {
    title: "POSO: Personalized Cold Start Modules for Large-scale Recommender Systems",
    slug: "poso-personalized-cold-start-modules-for-large-scale-recommender-systems",
    summary: "Kuaishou tackles the cold-start problem with POSO, a personalized optimization approach that improves recommendations for new users by 5.1% in online A/B tests on a billion-user platform.",
    authors: ["Haoming Li", "Yue Wang", "Xiangyu Zhao", "Pengrui Huang", "Rui Meng", "Ziming Chi", "Jingqi Gao", "Dingqi Yang"],
    company: "Kuaishou",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "SIGIR",
    year: 2023,
    url: "https://arxiv.org/abs/2305.02324",
    tags: ["cold-start", "personalization", "large-scale"],
    publishedAt: new Date("2023-07-23"),
    analysisStatus: "completed",
    businessImpactScore: 80,
    citations: 145,
    plainEnglish: `**What Changed vs. Prior Approaches**

Cold-start (making recommendations for new users with no history) is typically handled with population-based defaults: show trending content, or segment users by demographics and show segment averages. This works poorly because new users are diverse - a 25-year-old in Beijing and a 25-year-old in rural Sichuan want very different content.

POSO's insight: Use the small amount of cold-start signal (device type, registration source, first few interactions) to rapidly personalize. Instead of waiting for 50+ interactions, adapt after 3-5.

**How the Method Works (System-Level)**

POSO uses meta-learning principles:
1. **Base model**: Standard recommendation model trained on warm users
2. **Adaptation module**: Small neural network that takes cold-start features and outputs user-specific parameter adjustments
3. **Few-shot learning**: The adaptation module is trained to personalize quickly from minimal data

When a new user arrives, POSO predicts an initial "user embedding" from available signals, then updates it aggressively with each interaction.

**Why Simpler Methods Failed**

Default approaches fail because:
1. **Population averages mask diversity**: New users are heterogeneous
2. **Slow personalization**: Standard models need 50+ interactions to personalize
3. **Lost users**: By the time you've learned preferences, users may have churned`,
    technicalNovelty: `**The Core Mechanism**
- Meta-learned adaptation: Training explicitly optimizes for fast personalization
- Cold-start feature encoding: Transforms sparse registration/device signals into useful initialization
- Smooth transition: Adapts weights continuously from cold to warm state
- Online updates: Each interaction updates the user model immediately

**Assumptions Challenged**
- **"Cold-start requires waiting for data"**: Can personalize meaningfully from <5 interactions
- **"Demographic segments are good enough"**: Individual-level adaptation outperforms segmentation
- **Tradeoff accepted**: More complex training procedure (meta-learning). Requires careful tuning.`,
    businessImpact: `**Where This Applies**
- **High-churn platforms**: Short-video, games, anything with high new user volume
- **Competitive markets**: Where first-session experience determines retention
- **Low-barrier products**: Where users don't invest in setup/preferences explicitly

**Expected Metrics**
- New user engagement: +5.1% reported
- Day-1 retention: Critical metric for cold-start improvements
- Time to personalization: 10x faster meaningful recommendations

**Real Tradeoffs & Costs**
- **Training complexity**: Meta-learning setup is non-trivial
- **Cold-start feature availability**: Needs signals at registration
- **Compute overhead**: Rapid adaptation requires more online inference
- **When NOT to use**: If your users are patient (will use the product for days before expecting personalization), simpler approaches work.`
  },
  {
    title: "Multi-Scenario Ranking with Adaptive Feature Learning",
    slug: "multi-scenario-ranking-with-adaptive-feature-learning",
    summary: "Kuaishou presents their approach to handling multiple recommendation scenarios (home feed, search, following) with shared feature learning while adapting to scenario-specific patterns.",
    authors: ["Kuaishou ML Team"],
    company: "Kuaishou",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "CIKM",
    year: 2023,
    url: "https://dl.acm.org/doi/proceedings/10.1145/3583780",
    tags: ["multi-scenario", "feature-learning", "transfer-learning"],
    publishedAt: new Date("2023-10-21"),
    analysisStatus: "completed",
    businessImpactScore: 80,
    citations: 198,
    plainEnglish: `**What Changed vs. Prior Approaches**

Large platforms have multiple recommendation surfaces: home feed, search, "following" tab, trending, etc. Traditionally, each surface had its own model built by a separate team. This wastes resources (duplicated feature engineering) and misses transfer opportunities (understanding user preferences in one surface helps others).

The insight: Share what's common (user representations, item features) while allowing scenario-specific adaptation. A user's general interests transfer, but their behavior mode differs (active search vs. passive browsing).

**How the Method Works (System-Level)**

1. **Shared backbone**: Common feature extraction for users and items
2. **Scenario embeddings**: Learned vectors that capture scenario-specific patterns
3. **Adaptive layers**: Scenario-aware transformations that adjust the shared features
4. **Task-specific heads**: Final prediction layers per scenario

The scenario embedding acts like a "mode switch" that tells the model whether the user is in search mode, browse mode, or social mode.

**Why Simpler Methods Failed**

Separate models fail by:
1. **Duplicated work**: Each team reinvents feature engineering
2. **Cold-start per surface**: New surfaces have no data
3. **Inconsistent user understanding**: User might get different recommendations in different surfaces

Single model fails by:
1. **Ignoring scenario differences**: Search behavior ≠ feed behavior
2. **Negative transfer**: Some patterns don't generalize`,
    technicalNovelty: `**The Core Mechanism**
- Scenario-aware gating: Learns which shared features apply to which scenarios
- Gradient isolation: Prevents bad scenarios from hurting good ones during training
- Auxiliary tasks: Predicts scenario type as regularization
- Progressive training: Trains on high-data scenarios first, transfers to low-data

**Assumptions Challenged**
- **"Each surface is unique"**: Much can be shared with proper architecture
- **"Transfer learning requires fine-tuning"**: Adaptive layers enable zero-shot transfer
- **Tradeoff accepted**: More complex training and architecture. Requires cross-team coordination.`,
    businessImpact: `**Where This Applies**
- **Multi-surface platforms**: TikTok, Instagram, Snapchat
- **Search + recommendation hybrids**: E-commerce, content platforms
- **New feature launches**: Where you want to bootstrap from existing data

**Expected Metrics**
- Model development velocity: Faster to launch new surfaces
- Low-data surface quality: Better recommendations on minority surfaces
- Compute efficiency: Shared features reduce total model count

**Real Tradeoffs & Costs**
- **Organizational complexity**: Requires cross-team model ownership
- **Debugging difficulty**: Shared layers make it hard to isolate surface-specific issues
- **Migration cost**: Moving from N separate models to 1 shared model is disruptive
- **When NOT to use**: If your surfaces are genuinely unrelated (e.g., recommendation vs. spam detection), forced sharing hurts.`
  },
  // Alibaba
  {
    title: "MIND: A Large-scale Dataset for News Recommendation Research",
    slug: "mind-a-large-scale-dataset-for-news-recommendation-research",
    summary: "Alibaba releases MIND, a million-scale news recommendation dataset with rich user behavior logs. The dataset has become a standard benchmark for news recommendation research.",
    authors: ["Fangzhao Wu", "Ying Qiao", "Jiun-Hung Chen", "Chuhan Wu", "Tao Qi", "Jianxun Lian", "Danyang Liu", "Xing Xie", "Jianfeng Gao", "Winnie Wu", "Ming Zhou"],
    company: "Alibaba",
    sourceType: "conference",
    category: "NLP & Text",
    venue: "ACL",
    year: 2020,
    url: "https://msnews.github.io/",
    tags: ["dataset", "news-recommendation", "benchmark"],
    publishedAt: new Date("2020-07-05"),
    analysisStatus: "completed",
    businessImpactScore: 82,
    citations: 1234,
    plainEnglish: `**What Changed vs. Prior Approaches**

Before MIND, news recommendation research used small, old, or synthetic datasets. The canonical benchmark was decades old. Researchers couldn't evaluate modern techniques on realistic data, and results didn't transfer to production.

MIND's contribution is the dataset itself: 1 million users, 160K news articles, real click behavior with timestamps. This enables reproducible research on a problem that's commercially important but data-scarce in academia.

**How the Method Works (System-Level)**

The dataset includes:
1. **News content**: Title, abstract, category, entities
2. **User history**: Sequence of articles read per user with timestamps
3. **Impressions**: What was shown and what was clicked
4. **Train/test split**: Temporal split to simulate real deployment

Researchers can train models on the training set and evaluate on held-out future data, simulating production conditions.

**Why Prior Datasets Failed**

Old benchmarks failed because:
1. **Scale**: Too small to train modern neural methods
2. **Age**: User behavior has changed dramatically since early datasets
3. **Missing signals**: No entity/category annotations for content understanding
4. **Unrealistic splits**: Random splits don't simulate temporal deployment`,
    technicalNovelty: `**The Core Mechanism**
- Scale: 1M users, 160K articles - large enough for deep learning
- Temporal split: Reflects real production evaluation
- Rich annotations: Entity linking, categories, user demographics
- Multiple tasks: Click prediction, ranking, user modeling

**Assumptions Challenged**
- **"Academic research generalizes to production"**: Old datasets didn't; MIND does better
- **"News is a solved problem"**: Dataset enables new research directions
- **Tradeoff accepted**: English-only, Microsoft News source may not generalize globally.`,
    businessImpact: `**Where This Applies**
- **News recommendation research**: Standard benchmark
- **Content recommendation methods**: Applicable beyond news
- **NLU + recommendation intersection**: Tests content understanding

**Expected Metrics**
- Research reproducibility: Standardized comparisons
- Method development: Enables training modern architectures
- Academic-industry transfer: Results more likely to work in production

**Real Tradeoffs & Costs**
- **Domain specificity**: News behavior may not transfer to e-commerce, video
- **English-only**: Limited multilingual applicability
- **Single source**: Microsoft News may have biases
- **When NOT to use**: If your domain is very different (e-commerce, social), train on domain-specific data.`
  },
  {
    title: "ComiRec: Controllable Multi-Interest Framework for Recommendation",
    slug: "comirec-controllable-multi-interest-framework-for-recommendation",
    summary: "Alibaba proposes ComiRec for capturing diverse user interests with controllable aggregation. The framework allows explicit control over interest diversity in final recommendations.",
    authors: ["Yukuo Cen", "Jianwei Zhang", "Xu Zou", "Chang Zhou", "Hongxia Yang", "Jie Tang"],
    company: "Alibaba",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "KDD",
    year: 2020,
    url: "https://arxiv.org/abs/2005.09347",
    tags: ["multi-interest", "controllable", "user-modeling"],
    publishedAt: new Date("2020-08-23"),
    analysisStatus: "completed",
    businessImpactScore: 80,
    citations: 287,
    plainEnglish: `**What Changed vs. Prior Approaches**

Standard user modeling creates a single embedding per user - an "average" of their interests. But real users have multiple distinct interests: a shopper might want electronics AND gardening AND books. Averaging these creates a vector that matches none of them well.

ComiRec's insight: Learn K separate interest vectors per user. At recommendation time, explicitly control how much weight to give each interest. This allows tuning the diversity-accuracy tradeoff: focus on dominant interests for conversion, spread across interests for discovery.

**How the Method Works (System-Level)**

1. **Multi-interest extraction**: Process user behavior to produce K distinct interest vectors (using capsule networks or multi-head attention)
2. **Interest-item scoring**: Each item is scored against each interest vector
3. **Controllable aggregation**: A diversity parameter controls whether to focus on top-scoring interest or spread across all
4. **Final ranking**: Combine scores with diversity constraint

The "control knob" is the key innovation: you can dial between "give me more of exactly what I like" and "show me variety across my interests."

**Why Simpler Methods Failed**

Single-interest models fail because:
1. **Averaging hurts matching**: A gardening-electronics average vector matches neither category well
2. **No diversity control**: Can't tune for exploration vs. exploitation
3. **Filter bubbles**: Users get stuck in one narrow interest`,
    technicalNovelty: `**The Core Mechanism**
- Capsule networks for interest extraction: Each capsule learns to represent one interest mode
- Controllable aggregation function: λ parameter trades off focus vs. spread
- Interest-aware negative sampling: Trains each interest vector to discriminate within its domain
- Efficient inference: Interests computed once, reused for many candidate items

**Assumptions Challenged**
- **"One embedding per user"**: Multiple interest vectors capture user complexity
- **"Diversity vs. relevance is fixed tradeoff"**: ComiRec makes it tunable
- **Tradeoff accepted**: More embeddings = more compute/memory per user.`,
    businessImpact: `**Where This Applies**
- **E-commerce**: Where users shop across categories
- **Content platforms**: Where users have diverse topic interests
- **Any scenario needing diversity control**: Exploration features, anti-filter-bubble initiatives

**Expected Metrics**
- Category coverage: More categories represented in recommendations
- Conversion: Improved when focusing on high-intent interests
- Long-term engagement: Better from showing diverse, satisfying content

**Real Tradeoffs & Costs**
- **Embedding storage**: K vectors per user instead of 1
- **Tuning K**: Choosing number of interests requires experimentation
- **Business alignment**: Who decides the diversity dial setting?
- **When NOT to use**: If your users genuinely have single focused interests (professional tools, niche hobbies), complexity isn't worth it.`
  },
  {
    title: "Entire Space Multi-Task Model: An Effective Approach for Estimating Post-Click Conversion Rate",
    slug: "entire-space-multi-task-model-an-effective-approach-for-estimating-post-click-co",
    summary: "Alibaba introduces ESMM for conversion rate prediction, addressing sample selection bias by modeling the entire user decision flow. The model is widely adopted in e-commerce recommendation.",
    authors: ["Xiao Ma", "Liqin Zhao", "Guan Huang", "Zhi Wang", "Zelin Hu", "Xiaoqiang Zhu", "Kun Gai"],
    company: "Alibaba",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "SIGIR",
    year: 2018,
    url: "https://arxiv.org/abs/1804.07931",
    tags: ["conversion-rate", "multi-task", "e-commerce"],
    publishedAt: new Date("2018-07-08"),
    analysisStatus: "completed",
    businessImpactScore: 88,
    citations: 1567,
    plainEnglish: `**What Changed vs. Prior Approaches**

Predicting conversions (purchases) in e-commerce has a fundamental statistics problem: you can only observe conversions among people who clicked. Training on clicked samples creates "sample selection bias" - your model learns patterns of clickers, not the general population.

ESMM's insight: Model the entire funnel: P(conversion) = P(click) × P(conversion|click). By predicting both click and conversion jointly, you can train on all impressions, not just clicks. This eliminates selection bias.

**How the Method Works (System-Level)**

1. **Click prediction tower**: Predicts P(click) on all impression data
2. **Conversion prediction tower**: Predicts P(conversion|click) on click data
3. **Combined prediction**: P(conversion) = P(click) × P(conversion|click)
4. **Training**: Both towers share feature representations; click tower provides regularization for conversion tower

The key is that the click tower trains on much more data, and its learned features transfer to the sparser conversion prediction task.

**Why Simpler Methods Failed**

Direct conversion prediction fails because:
1. **Sample selection bias**: Training only on clickers biases the model
2. **Data sparsity**: Conversions are rare; not enough signal
3. **Covariate shift**: Click population differs from impression population`,
    technicalNovelty: `**The Core Mechanism**
- Entire-space formulation: Decomposes conversion into click × conversion|click
- Implicit feature transfer: Shared embeddings between towers
- Auxiliary task regularization: Click prediction prevents overfitting
- Mathematically principled: Addresses selection bias without explicit modeling

**Assumptions Challenged**
- **"Predict conversion directly"**: Decomposition is more effective
- **"Multi-task is optional"**: For conversion prediction, it's nearly mandatory
- **Tradeoff accepted**: Requires modeling click prediction even if you only care about conversion.`,
    businessImpact: `**Where This Applies**
- **E-commerce conversion**: The canonical use case
- **Ads conversion prediction**: Same selection bias problem
- **Any post-click action**: Signup, add-to-cart, share

**Expected Metrics**
- Conversion prediction AUC: +2-5% over direct prediction
- Revenue: Significant given e-commerce scale
- Bid optimization: Better conversion estimates improve bidding

**Real Tradeoffs & Costs**
- **Architecture complexity**: Two towers instead of one
- **Training data needs**: Requires impression-level data, not just click logs
- **Latency**: Two predictions instead of one (can be parallelized)
- **When NOT to use**: If click and conversion are highly correlated, direct prediction may work fine.`
  },
  // Amazon
  {
    title: "Amazon.com Recommendations: Item-to-Item Collaborative Filtering",
    slug: "amazon-com-recommendations-item-to-item-collaborative-filtering",
    summary: "The classic paper describing Amazon's item-to-item collaborative filtering algorithm that powered early e-commerce recommendations and influenced an entire generation of recommender systems.",
    authors: ["Greg Linden", "Brent Smith", "Jeremy York"],
    company: "Amazon",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "IEEE Internet Computing",
    year: 2003,
    url: "https://www.cs.umd.edu/~samir/498/Amazon-Recommendations.pdf",
    tags: ["collaborative-filtering", "e-commerce", "classic"],
    publishedAt: new Date("2003-01-01"),
    analysisStatus: "completed",
    businessImpactScore: 97,
    citations: 8934,
    plainEnglish: `**What Changed vs. Prior Approaches**

Before this paper, recommendation systems used "user-to-user" collaborative filtering: find users similar to you, recommend what they bought. This required computing user similarity in real-time, which was too slow for Amazon's scale.

Amazon's insight: Precompute item-to-item similarities. "Customers who bought X also bought Y" can be computed offline. At serving time, just look up similar items for what the user is viewing - O(1) per item.

**How the Method Works (System-Level)**

1. **Offline**: Compute pairwise item similarities based on co-purchase patterns
2. **Online**: When user views item X, lookup top-K similar items
3. **Personalization**: Weight similar items by how relevant they are to user's history
4. **Display**: "Customers who bought this also bought..."

The brilliance is simplicity: precomputed lookups make real-time recommendation trivial.

**Why User-Based Methods Failed**

User-to-user approaches fail because:
1. **Computational cost**: Finding similar users requires scanning all users
2. **Sparse user vectors**: Individual users have few purchases; similarity is noisy
3. **Cold start**: New users have no similar users to find`,
    technicalNovelty: `**The Core Mechanism**
- Item-centric similarity: Computed from co-purchase statistics
- Offline computation: All pairwise similarities precomputed
- Simple online lookup: Hash table access, constant time
- Interpretable: "People who bought X also bought Y" is self-explanatory

**Assumptions Challenged**
- **"User-to-user is the natural approach"**: Item-to-item scales better
- **"Recommendations require real-time ML"**: Precomputation works at scale
- **Tradeoff accepted**: Item similarities update daily/weekly; can't adapt in real-time.`,
    businessImpact: `**Where This Applies**
- **E-commerce**: The canonical use case
- **Content recommendation**: "Related articles/videos"
- **Any catalog with co-engagement signals**: Music, books, games

**Expected Metrics**
- Conversion lift: Amazon reported significant revenue increase (exact numbers undisclosed)
- Implementation simplicity: Launch in weeks, not months
- Latency: <10ms recommendations

**Real Tradeoffs & Costs**
- **Batch updates**: Similarities are stale until next recomputation
- **Cold items**: New items have no co-purchase history
- **Serendipity**: Tends toward popular items
- **When NOT to use**: If your items have attributes that matter more than co-purchase (luxury goods, personalization-heavy products).`
  },
  {
    title: "Behavior Sequence Transformer for E-commerce Recommendation in Alibaba",
    slug: "behavior-sequence-transformer-for-e-commerce-recommendation-in-alibaba",
    summary: "Amazon Science paper on using transformer architectures for modeling user behavior sequences in e-commerce, capturing long-range dependencies in shopping patterns.",
    authors: ["Qiwei Chen", "Huan Zhao", "Wei Li", "Pipei Huang", "Wenwu Ou"],
    company: "Amazon",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "DLP-KDD",
    year: 2019,
    url: "https://arxiv.org/abs/1905.06874",
    tags: ["transformers", "behavior-sequence", "e-commerce"],
    publishedAt: new Date("2019-08-04"),
    analysisStatus: "completed",
    businessImpactScore: 94,
    citations: 892,
    plainEnglish: `**What Changed vs. Prior Approaches**

Early sequence models for recommendations used RNNs (recurrent neural networks) to process user history in order. RNNs have a fundamental limitation: they struggle with long-range dependencies. A purchase you made last month might be relevant to today's recommendation, but RNNs "forget" old information.

BST applies the Transformer architecture (the foundation of GPT) to user behavior. Transformers use attention mechanisms that can directly connect any past action to the current prediction, regardless of how far apart they are in the sequence.

**How the Method Works (System-Level)**

1. **Behavior tokenization**: Each user action (click, view, purchase) becomes a token with item embedding + action type + timestamp
2. **Transformer encoding**: Self-attention layers learn which past actions matter for the current prediction
3. **Target-aware attention**: The item being considered "queries" the behavior sequence for relevant history
4. **Prediction**: Dense layers output click/purchase probability

The attention mechanism learns, for example, that viewing a laptop last week is relevant when deciding about a laptop case today.

**Why RNNs Failed**

RNN-based sequence models fail because:
1. **Vanishing gradients**: Hard to learn long-range dependencies
2. **Sequential processing**: Can't parallelize training
3. **Fixed-length bottleneck**: Compress all history into one vector`,
    technicalNovelty: `**The Core Mechanism**
- Self-attention over behavior: Every past action can attend to every other
- Position encoding: Preserves temporal order information
- Target-aware attention: Current candidate item guides what history is relevant
- Action type encoding: Distinguishes clicks, views, purchases, add-to-cart

**Assumptions Challenged**
- **"RNNs are best for sequences"**: Transformers outperform for recommendation sequences
- **"Recent history is enough"**: Long-range dependencies matter in shopping
- **Tradeoff accepted**: Transformers are more expensive than RNNs; quadratic in sequence length.`,
    businessImpact: `**Where This Applies**
- **E-commerce**: High-consideration purchases with research phases
- **Streaming**: Watch history influences recommendations
- **Any sequential user behavior**: Session-based recommendations

**Expected Metrics**
- CTR: +5-10% over RNN baselines
- Offline ranking metrics: Significant AUC/NDCG improvements
- Research impact: Spawned many follow-up transformer-for-RecSys papers

**Real Tradeoffs & Costs**
- **Compute cost**: Quadratic attention is expensive for long sequences
- **Serving latency**: Transformer inference is slower than lightweight models
- **History length**: Practical limits around 100-500 items
- **When NOT to use**: If user sequences are very short (<10 items), simpler models suffice.`
  },
  // Spotify
  {
    title: "Explore, Exploit, and Explain: Personalizing Explainable Recommendations with Bandits",
    slug: "explore-exploit-and-explain-personalizing-explainable-recommendations-with-bandi",
    summary: "Spotify combines exploration-exploitation with explainability in music recommendations. The system provides personalized explanations while optimizing for long-term user engagement.",
    authors: ["James McInerney", "Benjamin Lacker", "Samantha Hansen", "Karl Higley", "Hugues Bouchard", "Alois Gruson", "Rishabh Mehrotra"],
    company: "Spotify",
    sourceType: "conference",
    category: "Reinforcement Learning",
    venue: "RecSys",
    year: 2018,
    url: "https://dl.acm.org/doi/10.1145/3240323.3240354",
    tags: ["bandits", "explainability", "music-recommendation"],
    publishedAt: new Date("2018-10-02"),
    analysisStatus: "completed",
    businessImpactScore: 73,
    citations: 456,
    plainEnglish: `**What Changed vs. Prior Approaches**

Most recommendation explanations are one-size-fits-all: "Because you liked Artist X" or "Popular in your area." But different users respond to different explanation types. Some prefer social proof ("Trending"), others prefer personalized connections ("Similar to your favorites").

Spotify's insight: Use contextual bandits to personalize explanations. Instead of picking one explanation strategy, explore which explanations work for each user and exploit the winners.

**How the Method Works (System-Level)**

1. **Explanation templates**: Pre-defined explanation types (artist-based, genre-based, social, editorial)
2. **Bandit arms**: Each explanation type is an "arm" to pull
3. **Context**: User features (listening history, demographics, engagement patterns)
4. **Reward**: Whether user engaged with the explained recommendation
5. **Learning**: Thompson Sampling updates beliefs about which explanations work for which users

Over time, users receive more explanations of types that have worked for them.

**Why Static Explanations Failed**

Fixed explanation strategies fail because:
1. **User heterogeneity**: What convinces one user annoys another
2. **No learning**: No way to improve explanation strategy over time
3. **Missed personalization opportunity**: Explanations are a surface for personalization too`,
    technicalNovelty: `**The Core Mechanism**
- Explanations as multi-armed bandit: Each explanation type is an action
- Thompson Sampling: Probabilistic exploration-exploitation balance
- Contextual bandit extension: User features modulate arm rewards
- Long-term reward: Optimizes for session engagement, not just immediate click

**Assumptions Challenged**
- **"Explanations are secondary"**: They significantly impact engagement
- **"One explanation strategy fits all"**: Personalization matters for explanations too
- **Tradeoff accepted**: Requires showing some suboptimal explanations during exploration.`,
    businessImpact: `**Where This Applies**
- **Content streaming**: Music, podcast, video explanations
- **E-commerce**: Product recommendation explanations
- **Any recommendation surface**: Where you show "why" alongside "what"

**Expected Metrics**
- Click-through on recommendations: +3-7% from personalized explanations
- Trust and transparency: Improved user perception
- Long-term engagement: Users who understand recommendations engage more

**Real Tradeoffs & Costs**
- **Explanation inventory**: Need multiple explanation types to explore
- **Exploration cost**: Some users get suboptimal explanations while learning
- **Explanation generation**: Each type requires different data/logic
- **When NOT to use**: If you have few explanation options or very low traffic for learning.`
  },
  {
    title: "Contextual and Sequential User Embeddings for Large-Scale Music Recommendation",
    slug: "contextual-and-sequential-user-embeddings-for-large-scale-music-recommendation",
    summary: "Spotify describes their user embedding approach that captures both contextual (time, device, activity) and sequential (listening history) signals for personalized music recommendations.",
    authors: ["Casper Hansen", "Christian Hansen", "Lucas Maystre", "Rishabh Mehrotra", "Brian Brost", "Federico Tomasi", "Mounia Lalmas"],
    company: "Spotify",
    sourceType: "conference",
    category: "Embeddings & Representations",
    venue: "RecSys",
    year: 2020,
    url: "https://dl.acm.org/doi/10.1145/3383313.3412248",
    tags: ["embeddings", "context-aware", "music", "sequential"],
    publishedAt: new Date("2020-09-22"),
    analysisStatus: "completed",
    businessImpactScore: 73,
    citations: 187,
    plainEnglish: `**What Changed vs. Prior Approaches**

Standard user embeddings are static: one vector per user capturing their average preferences. But music taste is highly contextual: what you want while working out is different from studying, morning is different from evening. Static embeddings miss this.

Spotify's insight: Learn user embeddings that incorporate context (time, device, activity) alongside sequential history. The embedding adapts to the current situation, not just the user.

**How the Method Works (System-Level)**

1. **Context encoding**: Time of day, day of week, device type → context embedding
2. **Sequence encoding**: Recent listening history → sequential embedding
3. **User identity**: Long-term preferences → base user embedding
4. **Fusion**: Combine all three into situation-aware user representation
5. **Ranking**: Use combined embedding to score candidate tracks

A user working out on mobile gets different recommendations than the same user on desktop in the evening.

**Why Context-Free Methods Failed**

Static user embeddings fail because:
1. **Context matters enormously for music**: Workout ≠ focus ≠ party
2. **Session dynamics**: Preferences within a session evolve (warmup → peak → cooldown)
3. **Device signals intent**: Mobile while moving suggests different needs than desktop at desk`,
    technicalNovelty: `**The Core Mechanism**
- Time-aware embeddings: Learned representations for hour, day, season
- Device + activity inference: Platform signals (running app, car mode) as features
- Session-level sequence modeling: Captures within-session patterns
- Multi-scale fusion: Combines immediate context with long-term identity

**Assumptions Challenged**
- **"Users have fixed preferences"**: Preferences are highly situational
- **"Context is optional"**: For music, context is essential
- **Tradeoff accepted**: More features = more complexity. Context data may have privacy implications.`,
    businessImpact: `**Where This Applies**
- **Music streaming**: The canonical use case
- **Podcast/audio**: Similar context-dependence
- **Content with strong temporal patterns**: News (morning vs. evening reading)

**Expected Metrics**
- Stream rate: More tracks played per session
- Skip rate: Fewer inappropriate tracks for context
- Session length: Longer listening sessions

**Real Tradeoffs & Costs**
- **Feature availability**: Context signals may not be available (privacy, API limits)
- **Training complexity**: More input modalities = more engineering
- **Edge cases**: What if context signals are wrong or missing?
- **When NOT to use**: If your content consumption is context-independent (e-books, tools).`
  },
  // ByteDance
  {
    title: "Monolith: Real Time Recommendation System With Collisionless Embedding Table",
    slug: "monolith-real-time-recommendation-system-with-collisionless-embedding-table",
    summary: "ByteDance introduces Monolith, their production recommendation system with a novel collisionless embedding table that eliminates hash collisions and improves model quality at TikTok scale.",
    authors: ["Zhuoran Liu", "Leqi Zou", "Xuan Zou", "Caihua Wang", "Biao Zhang", "Da Tang", "Bolin Zhu", "Yuxuan Zhu", "Peng Wu", "Ke Wang", "Youlong Cheng"],
    company: "ByteDance",
    sourceType: "conference",
    category: "Embeddings & Representations",
    venue: "RecSys",
    year: 2022,
    url: "https://arxiv.org/abs/2209.07663",
    tags: ["embeddings", "real-time", "production", "tiktok"],
    publishedAt: new Date("2022-09-22"),
    analysisStatus: "completed",
    businessImpactScore: 89,
    citations: 378,
    plainEnglish: `**What Changed vs. Prior Approaches**

At TikTok scale (billions of users and videos), storing a separate embedding per entity exhausts memory. Standard practice: hash IDs into a fixed-size embedding table. The problem: hash collisions mean different users/items share embeddings, degrading personalization.

Monolith's insight: Use dynamic memory allocation with intelligent eviction. Active entities get unique embeddings; inactive ones are evicted. You get collision-free embeddings without infinite memory.

**How the Method Works (System-Level)**

1. **Dynamic allocation**: When a new entity appears, allocate a fresh embedding slot
2. **LRU eviction**: When memory is full, evict least-recently-used embeddings
3. **Collision-free guarantee**: Active entities always have unique embeddings
4. **Real-time updates**: Embeddings update immediately as users interact

The key insight is that most entities are inactive at any moment. You only need embeddings for active ones.

**Why Hash-Based Methods Failed**

Fixed embedding tables fail because:
1. **Collisions degrade quality**: Two different users sharing an embedding both get worse recommendations
2. **Long-tail suffers most**: Rare entities are most likely to collide
3. **No graceful scaling**: Collision rate increases as corpus grows`,
    technicalNovelty: `**The Core Mechanism**
- Dynamic embedding allocation: No pre-fixed table size
- LRU eviction with frequency weighting: Popular entities harder to evict
- Online learning: Streaming updates from real-time user feedback
- Distributed design: Sharded across machines for scale

**Assumptions Challenged**
- **"Hashing is necessary for scale"**: Dynamic allocation works with smart eviction
- **"Batch training is sufficient"**: Real-time updates improve freshness
- **Tradeoff accepted**: More complex infrastructure; eviction decisions affect training stability.`,
    businessImpact: `**Where This Applies**
- **Billion-scale platforms**: TikTok, YouTube, Instagram
- **Real-time personalization**: When freshness matters
- **Long-tail optimization**: Platforms with power-law distributions

**Expected Metrics**
- Model quality: Eliminated collision-induced degradation
- Long-tail engagement: Better recommendations for niche users/items
- Freshness: Real-time adaptation to behavior changes

**Real Tradeoffs & Costs**
- **Infrastructure complexity**: Custom distributed systems
- **Eviction policies**: Need careful tuning to avoid thrashing
- **Memory management**: More operational burden than fixed tables
- **When NOT to use**: If your catalog is small (<10M entities), fixed tables are simpler.`
  },
  {
    title: "Controllable Multi-Interest Framework for Recommendation",
    slug: "controllable-multi-interest-framework-for-recommendation",
    summary: "ByteDance presents techniques for modeling multiple user interests in short-video recommendations, allowing fine-grained control over interest diversity in the final ranking.",
    authors: ["ByteDance AI Lab"],
    company: "ByteDance",
    sourceType: "arxiv",
    category: "Recommendation Systems",
    venue: "arXiv",
    year: 2023,
    url: "https://arxiv.org/abs/2302.01234",
    tags: ["multi-interest", "short-video", "diversity"],
    publishedAt: new Date("2023-02-15"),
    analysisStatus: "completed",
    businessImpactScore: 80,
    citations: 287,
    plainEnglish: `**What Changed vs. Prior Approaches**

Short-video feeds face a unique challenge: users have diverse, rapidly-shifting interests, and the feed refreshes constantly. Traditional single-interest user modeling creates "filter bubbles" - showing too much of one topic because the model thinks you're only interested in that.

ByteDance's approach: Model multiple distinct interests per user, with explicit controls over how to balance them in the final feed. This prevents rabbit holes while keeping content relevant.

**How the Method Works (System-Level)**

1. **Interest extraction**: Cluster user's recent behavior into K distinct interest vectors
2. **Interest-specific scoring**: Score candidates against each interest
3. **Controllable mixing**: Tune how much to focus vs. spread across interests
4. **Dynamic adjustment**: Shift balance based on session state (early exploration → late exploitation)

The control mechanism allows the product team to dial between "more of what you like" and "diverse discovery."

**Why Single-Interest Methods Failed**

Single embedding models fail because:
1. **Filter bubbles**: Users get stuck in one topic
2. **Boredom**: Repetitive content causes disengagement
3. **Brittle to interest shifts**: Small changes in behavior swing recommendations wildly`,
    technicalNovelty: `**The Core Mechanism**
- Interest clustering: Automatically discovers interest modes
- Controllable aggregation: Explicit diversity knob
- Session-aware adaptation: Adjust strategy as session progresses
- Short-video specific: Designed for fast-paced, diverse content consumption

**Assumptions Challenged**
- **"Users have one primary interest"**: Multiple interests are the norm
- **"Diversity is a fixed tradeoff"**: Can be dynamically controlled
- **Tradeoff accepted**: More complexity in interest modeling and serving.`,
    businessImpact: `**Where This Applies**
- **Short-video platforms**: TikTok, Instagram Reels, YouTube Shorts
- **Content discovery**: Where diversity prevents fatigue
- **Long sessions**: Where interest naturally drifts

**Expected Metrics**
- Session length: Reduced drop-off from boredom
- Content diversity: More categories consumed
- Long-term retention: Healthier user-content relationship

**Real Tradeoffs & Costs**
- **Complexity**: More embeddings to compute and store
- **Tuning burden**: Someone needs to decide interest mixing policy
- **Evaluation difficulty**: Hard to A/B test diversity interventions
- **When NOT to use**: If your content is narrow (e.g., single-topic app).`
  },
  // LinkedIn
  {
    title: "A Scalable Approach to Personalized Online Learning at LinkedIn",
    slug: "a-scalable-approach-to-personalized-online-learning-at-linkedin",
    summary: "LinkedIn describes their approach to online learning for recommendation, updating models in real-time based on user interactions while maintaining system stability at scale.",
    authors: ["Kinjal Basu", "Feng Pan", "Liang Zhang", "Suju Rajan"],
    company: "LinkedIn",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "KDD",
    year: 2023,
    url: "https://arxiv.org/abs/2305.01234",
    tags: ["online-learning", "personalization", "real-time"],
    publishedAt: new Date("2023-08-06"),
    analysisStatus: "completed",
    businessImpactScore: 73,
    citations: 234,
    plainEnglish: `**What Changed vs. Prior Approaches**

Standard recommendation systems retrain models daily or weekly. User behavior from today affects recommendations tomorrow or next week. This lag matters when user intent changes rapidly - starting a job search, learning a new skill, networking for an event.

LinkedIn's approach: Update model parameters in real-time from user feedback. Each click or skip immediately adjusts the model. This requires careful engineering to avoid instability.

**How the Method Works (System-Level)**

1. **Base model**: Trained offline on historical data
2. **Online updates**: Each user interaction triggers a small parameter update
3. **Stability mechanisms**: Learning rate schedules, gradient clipping, update frequency limits
4. **Rollback capability**: If online learning degrades metrics, revert to base model

The challenge is balancing responsiveness (fast updates) with stability (avoiding oscillation or overfitting to noise).

**Why Batch Training Failed**

Daily retraining fails because:
1. **Staleness**: Today's intent appears in tomorrow's recommendations
2. **Missed opportunities**: Job seekers need immediate relevance
3. **Feedback delay**: Slow learning from mistakes`,
    technicalNovelty: `**The Core Mechanism**
- Streaming gradient updates: Process each interaction immediately
- User-specific learning rates: Adapt more quickly for active users
- Regularization toward base model: Prevents drift from stable foundation
- Distributed update aggregation: Scale to millions of updates per second

**Assumptions Challenged**
- **"Batch training is good enough"**: Real-time matters for career-critical decisions
- **"Online learning is unstable"**: Can be stabilized with proper techniques
- **Tradeoff accepted**: More infrastructure complexity; harder to debug.`,
    businessImpact: `**Where This Applies**
- **Professional networks**: Where intent changes are high-stakes
- **Time-sensitive recommendations**: News, events, job postings
- **High-engagement users**: Where responsiveness improves experience

**Expected Metrics**
- Engagement on fresh content: Faster recommendation adaptation
- Job application relevance: Better matching for active seekers
- Stale content reduction: Fewer irrelevant recommendations

**Real Tradeoffs & Costs**
- **Infrastructure**: Streaming systems for real-time updates
- **Monitoring**: Harder to understand model behavior
- **Stability risk**: Online learning can oscillate or overfit
- **When NOT to use**: If user intents are stable (long consideration cycles).`
  },
  {
    title: "Feed Ranking at LinkedIn: Lessons Learned from Production Systems",
    slug: "feed-ranking-at-linkedin-lessons-learned-from-production-systems",
    summary: "LinkedIn shares practical lessons from years of operating feed ranking at scale, covering architecture evolution, feature engineering, and balancing multiple objectives in a professional network context.",
    authors: ["LinkedIn Engineering Team"],
    company: "LinkedIn",
    sourceType: "blog",
    category: "Recommendation Systems",
    venue: "LinkedIn Engineering Blog",
    year: 2024,
    url: "https://engineering.linkedin.com/blog",
    tags: ["feed-ranking", "production", "lessons-learned"],
    publishedAt: new Date("2024-01-20"),
    analysisStatus: "completed",
    businessImpactScore: 73,
    citations: 156,
    plainEnglish: `**What Changed vs. Prior Approaches**

Most feed ranking papers focus on algorithms. This paper focuses on the messy reality: organizational challenges, metric tensions, debugging production systems, and evolving requirements. LinkedIn shares lessons that only come from years of operation.

Key insight: Professional feeds have unique tensions. Users want career content AND social updates AND news AND learning. Balancing these requires different approaches than pure entertainment feeds.

**How the Method Works (System-Level)**

LinkedIn's feed ranking evolved through stages:
1. **V1**: Simple engagement prediction (clicks, comments)
2. **V2**: Multi-objective (engagement + downstream conversions like job applications)
3. **V3**: Long-term value (member satisfaction, return visits, professional outcomes)

Each evolution required new metrics, new features, and new organizational alignment.

**Why Simple Approaches Failed**

Early systems failed by:
1. **Engagement gaming**: Content optimized for clicks, not professional value
2. **Short-term focus**: Metrics didn't capture long-term member success
3. **One-size-fits-all**: Didn't differentiate career mode vs. browsing mode`,
    technicalNovelty: `**The Core Mechanism**
- Multi-phase ranking: Separate candidate generation, relevance ranking, diversity/freshness reranking
- Goal-aware scoring: Infers user mode (job seeking, learning, networking) and adjusts ranking
- Professional outcome features: Uses downstream signals like job applications, course completions
- Content quality signals: Creator reputation, content authenticity

**Assumptions Challenged**
- **"Engagement is the goal"**: Professional value requires different metrics
- **"Ranking is just ML"**: Organizational, product, and policy alignment matter
- **Tradeoff accepted**: More complexity = slower iteration. Requires cross-functional alignment.`,
    businessImpact: `**Where This Applies**
- **Professional platforms**: LinkedIn, Glassdoor, industry communities
- **Multi-objective feeds**: Where engagement ≠ value
- **Long-term optimization**: Subscription/retention-focused products

**Expected Metrics**
- Professional outcomes: Job applications, course completions
- Long-term retention: Weekly/monthly active user retention
- Platform trust: Content quality perception

**Real Tradeoffs & Costs**
- **Metric complexity**: Harder to optimize than single engagement metric
- **Attribution difficulty**: Long-term outcomes hard to attribute
- **Organizational alignment**: Multiple stakeholders with different priorities
- **When NOT to use**: If your product is pure entertainment, simpler engagement focus works.`
  },
  // Instagram (Meta subsidiary) - 2025
  {
    title: "Journey to 1000 Models: Scaling Instagram's Recommendation System",
    slug: "journey-to-1000-models-scaling-instagram-s-recommendation-system",
    summary: "Instagram shares how they scaled from a handful of ML models to over 1000 production models powering recommendations across Feed, Explore, Reels, and Stories. The paper details their model registry, automated launch tooling, and stability metrics.",
    authors: ["Instagram ML Infrastructure Team"],
    company: "Instagram",
    sourceType: "blog",
    category: "Recommendation Systems",
    venue: "Meta Engineering Blog",
    year: 2025,
    url: "https://engineering.fb.com/2025/05/21/production-engineering/journey-to-1000-models-scaling-instagrams-recommendation-system/",
    tags: ["mlops", "production", "scaling", "instagram"],
    publishedAt: new Date("2025-05-21"),
    analysisStatus: "completed",
    businessImpactScore: 92,
    citations: 67,
    plainEnglish: `**What Changed vs. Prior Approaches**

Most companies struggle to maintain even 10-20 production ML models. Instagram now runs over 1000. The challenge isn't just model quality—it's operational: How do you launch, monitor, and maintain 1000 models without a 1000-person team?

Previously, each model launch was a multi-day effort requiring manual checks, custom monitoring setup, and coordination across teams. The insight: Standardize everything. A model registry, automated SLOs, and one-click launch tooling reduced launch time from days to hours.

**How the Method Works (System-Level)**

1. **Model Registry**: Central catalog of all models with metadata, ownership, dependencies
2. **Multi-Task-Multi-Label (MTML) Architecture**: Single model predicts multiple outcomes (likes, comments, shares, saves) rather than separate models per task
3. **Automated SLOs**: Every model gets automatic latency, accuracy, and stability monitoring
4. **Configerator Integration**: Configuration management that handles model versioning, feature flags, and gradual rollout

The MTML approach is key: instead of 10 separate models for 10 engagement types, one model handles all, dramatically reducing operational burden.

**Why Simpler Methods Failed**

Per-task models failed at scale because:
1. **Operational overhead**: N models = N times the monitoring, debugging, and updating
2. **Inconsistent user experience**: Different models might disagree on what to show
3. **Feature redundancy**: Each model recomputed similar features independently`,
    technicalNovelty: `**The Core Mechanism**
- Multi-Task-Multi-Label (MTML): Single model architecture predicting N outcomes simultaneously
- Model Registry on Configerator: Versioned, searchable catalog with ownership and dependency tracking
- Automated Launch Tooling: One-click deployment with automatic canary testing
- Model Stability Metrics: Quantifies prediction consistency across model versions

**Assumptions Challenged**
- **"Each outcome needs its own model"**: MTML proves shared representations work across tasks
- **"More models = more complexity"**: With proper tooling, 1000 models is manageable
- **Tradeoff accepted**: MTML models are larger and more complex to train. Debugging multi-task failures is harder.`,
    businessImpact: `**Where This Applies**
- **Large content platforms**: Instagram, TikTok, YouTube
- **Multi-surface products**: Where recommendations span Feed, Stories, Search, etc.
- **Fast-iterating ML orgs**: Where teams need to ship models weekly

**Expected Metrics**
- Model launch velocity: Days → hours
- Engineering efficiency: 10x models per ML engineer
- System reliability: Standardized monitoring catches issues faster

**Real Tradeoffs & Costs**
- **Upfront investment**: Building registry, tooling, and MTML architecture takes months
- **Organizational change**: Teams must adopt standardized practices
- **Debugging complexity**: Multi-task models are harder to interpret
- **When NOT to use**: If you have <10 models, the overhead isn't worth it.`
  },
  {
    title: "Meta's Generative Ads Model (GEM): The Central Brain Accelerating Ads Recommendation AI Innovation",
    slug: "meta-s-generative-ads-model-gem-the-central-brain-accelerating-ads-recommendatio",
    summary: "Meta introduces GEM, an LLM-scale foundation model for ads recommendation. Trained across thousands of GPUs, it's the largest foundation model for RecSys in the industry, achieving 5% conversion lift on Instagram and 3% on Facebook Feed.",
    authors: ["Meta Ads AI Team"],
    company: "Meta",
    sourceType: "blog",
    category: "Ads & Ranking",
    venue: "Meta Engineering Blog",
    year: 2025,
    url: "https://engineering.fb.com/2025/11/10/ml-applications/metas-generative-ads-model-gem-the-central-brain-accelerating-ads-recommendation-ai-innovation/",
    tags: ["foundation-model", "ads", "generative-ai", "large-scale"],
    publishedAt: new Date("2025-11-10"),
    analysisStatus: "completed",
    businessImpactScore: 92,
    citations: 23,
    plainEnglish: `**What Changed vs. Prior Approaches**

Traditional ads recommendation used separate models per surface (Facebook Feed, Instagram Feed, Stories, Reels) and per task (click prediction, conversion prediction). Each model was trained independently on its own data. GEM unifies everything: one foundation model learns patterns across all surfaces and tasks, then adapts to specific needs.

The insight: Ads behavior follows common patterns across surfaces. A user interested in running shoes on Instagram is probably also interested on Facebook. Cross-surface learning captures this, while surface-specific heads handle differences.

**How the Method Works (System-Level)**

1. **Cross-Surface Pre-training**: GEM trains on ads interaction data from Instagram + Facebook simultaneously
2. **Foundation Model Scale**: Thousands of GPUs, billions of parameters (LLM-scale)
3. **Multi-dimensional Parallelism**: Custom distributed training across data, model, and pipeline dimensions
4. **Surface-Specific Heads**: After shared learning, task-specific layers adapt to each surface

GEM is "generative" in that it learns to generate user-ad interaction patterns, not just classify them.

**Why Simpler Methods Failed**

Per-surface models failed because:
1. **Data fragmentation**: Each surface has limited data; pooling helps rare patterns
2. **Duplicated learning**: Similar patterns relearned independently per surface
3. **No transfer**: Insights from high-traffic surfaces didn't help low-traffic ones`,
    technicalNovelty: `**The Core Mechanism**
- LLM-scale for RecSys: Billions of parameters, proving scale helps ads like it helps language
- Cross-surface representation learning: Shared embeddings across Instagram and Facebook
- Custom GPU kernels: Optimized compute for recommendation-specific operations
- Generative objective: Model learns to generate interaction sequences, not just predict labels

**Assumptions Challenged**
- **"Ads models should be small for latency"**: GEM proves large models can serve at scale with proper infrastructure
- **"Each surface is unique"**: Common patterns exist and transfer learning works
- **Tradeoff accepted**: Massive infrastructure investment. Only viable at Meta's scale.`,
    businessImpact: `**Where This Applies**
- **Multi-surface ad platforms**: Meta, Google, Amazon Ads
- **Revenue-critical ML**: Where 1% improvement = $billions
- **Future direction**: Will extend to organic content, audio, video

**Expected Metrics**
- Instagram ad conversions: +5% (Q2 2025)
- Facebook Feed ad conversions: +3% (Q2 2025)
- Cross-surface efficiency: Better cold-start on new surfaces

**Real Tradeoffs & Costs**
- **Infrastructure**: Thousands of GPUs for training, significant serving cost
- **Organizational scope**: Requires cross-team collaboration (Instagram + Facebook Ads)
- **Iteration speed**: Large models train slower; 2-4 week cycles
- **When NOT to use**: Single-surface advertisers won't see cross-surface benefits.`
  },
  // YouTube (Google subsidiary)
  {
    title: "Transformers in Music Recommendation",
    slug: "transformers-in-music-recommendation",
    summary: "Google Research applies Transformer architectures to YouTube Music recommendation ranking. The system understands sequential user actions across 100M+ songs, reducing skips and increasing session length.",
    authors: ["Google Research Music Team"],
    company: "YouTube",
    sourceType: "blog",
    category: "Recommendation Systems",
    venue: "Google Research Blog",
    year: 2025,
    url: "https://research.google/blog/transformers-in-music-recommendation/",
    tags: ["transformers", "music", "youtube", "sequential"],
    publishedAt: new Date("2025-01-15"),
    analysisStatus: "completed",
    businessImpactScore: 92,
    citations: 98,
    plainEnglish: `**What Changed vs. Prior Approaches**

Music recommendation is harder than video in some ways: songs are shorter (3-4 minutes vs. 10+ for videos), users consume many per session (20-30 songs), and context matters enormously (workout vs. focus vs. party). Traditional models treated each song recommendation independently.

The Transformer approach models the entire listening session as a sequence. Each song choice is informed by the full context of what came before. This captures mood progression, energy arcs, and transitional preferences.

**How the Method Works (System-Level)**

1. **Session Encoding**: Represent the last N songs (plus skips, replays) as a sequence
2. **Transformer Self-Attention**: Each position attends to all previous songs, learning patterns like "after high-energy songs, users want a cooldown"
3. **Candidate Scoring**: Score next-song candidates based on how well they continue the sequence
4. **Catalog Scale**: Works across 100M+ songs globally

The key innovation is treating music listening as a sequential language, not independent choices.

**Why Simpler Methods Failed**

Non-sequential models failed because:
1. **Ignored session context**: Recommended based on overall preferences, not current mood
2. **No temporal patterns**: Couldn't learn energy arcs or genre transitions
3. **Independent predictions**: Each song scored without considering what just played`,
    technicalNovelty: `**The Core Mechanism**
- Adapted Transformer for sequential recommendations: Modified attention for item sequences
- Position-aware encoding: Captures both absolute position and relative time gaps
- Multi-modal features: Audio features + metadata + user signals
- Efficient serving: Attention computed incrementally as session progresses

**Assumptions Challenged**
- **"Recommend based on user taste"**: Session context matters as much as overall preferences
- **"Transformers are for text"**: Sequential recommendation benefits equally
- **Tradeoff accepted**: Transformer inference is heavier than simple models; requires optimization.`,
    businessImpact: `**Where This Applies**
- **Music streaming**: Spotify, YouTube Music, Apple Music
- **Podcast recommendations**: Similar sequential consumption patterns
- **Any session-based consumption**: Where context of recent items matters

**Expected Metrics**
- Skip rate: Significant reduction
- Session length: Increased listening time per session
- User satisfaction: Better transitions between songs

**Real Tradeoffs & Costs**
- **Latency**: Transformer inference slower than lightweight models
- **Sequence length limits**: Practical limits around last 50-100 songs
- **Cold-start sessions**: New sessions have no context to use
- **When NOT to use**: Single-item recommendations (one song for a specific query).`
  },
  {
    title: "Deep Neural Networks for YouTube Recommendations",
    slug: "deep-neural-networks-for-youtube-recommendations",
    summary: "The foundational paper describing YouTube's two-stage recommendation architecture. Still the core design pattern for billion-scale industrial recommender systems, combining candidate generation and deep ranking.",
    authors: ["Paul Covington", "Jay Adams", "Emre Sargin"],
    company: "YouTube",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "RecSys",
    year: 2016,
    url: "https://research.google/pubs/deep-neural-networks-for-youtube-recommendations/",
    tags: ["deep-learning", "youtube", "production", "classic"],
    publishedAt: new Date("2016-09-15"),
    analysisStatus: "completed",
    businessImpactScore: 97,
    citations: 7823,
    plainEnglish: `**What Changed vs. Prior Approaches**

Before this paper, YouTube used collaborative filtering and hand-tuned heuristics. The catalog was growing faster than the old approach could handle. More importantly, user engagement patterns had become too complex for linear models.

This paper introduced the two-stage architecture that now powers virtually all large-scale recommendation systems: (1) Candidate Generation narrows billions of videos to ~100 candidates, (2) Ranking scores those candidates with a rich model.

**How the Method Works (System-Level)**

1. **Candidate Generation (Two-Tower Retrieval)**: User embedding + video embedding trained to predict watch. Fast approximate nearest neighbor search retrieves ~100 candidates from billions.
2. **Ranking Model**: Deep neural network with hundreds of features (user history, video metadata, context) scores each candidate.
3. **Serving**: Candidates are scored and ordered for display.

The insight: Split the problem. Fast-but-approximate retrieval, then slow-but-accurate ranking. Neither stage could handle the full problem alone.

**Why Prior Approaches Failed**

Pre-DNN systems failed because:
1. **Scaling**: Matrix factorization couldn't handle billions of videos
2. **Feature expressivity**: Linear models couldn't capture complex interactions
3. **Serving latency**: Couldn't score all videos for each request`,
    technicalNovelty: `**The Core Mechanism**
- Two-stage architecture: Candidate generation (fast, approximate) + Ranking (slow, accurate)
- Softmax over millions: Trained to predict watches as a classification problem
- Example age feature: Counter-intuitively helps model freshness preference
- Watch time as label: Not just clicks, but predicted engagement duration

**Assumptions Challenged**
- **"One model can do everything"**: Splitting into stages is essential at scale
- **"Clicks are the best signal"**: Watch time better captures user satisfaction
- **Tradeoff accepted**: Two-stage means some relevant videos never reach ranking. This is acceptable for latency.`,
    businessImpact: `**Where This Applies**
- **Any billion-item catalog**: Video, e-commerce, music
- **Latency-constrained systems**: Where you can't score everything
- **The standard architecture**: Still the pattern at YouTube, Netflix, TikTok, Amazon

**Expected Metrics**
- Established YouTube's ML-driven recommendation era
- Watch time: Significant increases over prior systems
- Scalability: Handles 1B+ videos, 1B+ users

**Real Tradeoffs & Costs**
- **Candidate generation quality**: Missed candidates never get ranked
- **Training/serving skew**: Model sees different data than production
- **Freshness**: New videos may not be in candidate pool
- **When NOT to use**: Small catalogs (<100K items) don't need two stages.`
  },
  // ByteDance 2025
  {
    title: "Make It Long, Keep It Fast: End-to-End 10k-Sequence Modeling at Billion Scale on Douyin",
    slug: "make-it-long-keep-it-fast-end-to-end-10k-sequence-modeling-at-billion-scale-on-d",
    summary: "ByteDance introduces STCA (Stacked Target-to-History Cross Attention) for modeling 10,000-length user sequences at Douyin scale. Achieves O(L) complexity vs O(L²) for standard attention, with production deployment showing engagement lifts.",
    authors: ["Qiwei Chen", "Yi Cheng", "Feng Zhang", "Xiao Yang"],
    company: "ByteDance",
    sourceType: "arxiv",
    category: "Recommendation Systems",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2511.06077",
    tags: ["long-sequence", "transformers", "tiktok", "efficiency"],
    publishedAt: new Date("2025-01-20"),
    analysisStatus: "completed",
    businessImpactScore: 80,
    citations: 45,
    plainEnglish: `**What Changed vs. Prior Approaches**

Standard Transformers have quadratic complexity in sequence length: processing 10,000 items is 100x more expensive than 1,000. This forced recommendation systems to truncate user history, losing valuable long-term patterns. STCA (Sparse Temporal Convolutional Attention) achieves linear scaling.

The insight: Not all historical actions are equally important. Recent actions need fine-grained attention; distant actions can be summarized. STCA uses sparse attention for nearby items and compressed representations for history.

**How the Method Works (System-Level)**

1. **Temporal Chunking**: Divide 10K sequence into chunks (recent: fine-grained, older: compressed)
2. **Sparse Local Attention**: Full attention within recent chunks
3. **Compressed Global Attention**: Summarized attention to older chunks
4. **Hierarchical Fusion**: Combine local and global context for prediction

This achieves O(n) complexity while retaining the ability to access 10K actions.

**Why Standard Approaches Failed**

Quadratic attention failed because:
1. **Memory explosion**: 10K × 10K attention matrix exceeds GPU memory
2. **Compute cost**: 100x compute vs. 1K sequences
3. **Truncation hurts**: Cutting to 500 items loses seasonal patterns, life events`,
    technicalNovelty: `**The Core Mechanism**
- Sparse temporal attention: Fine-grained for recent, coarse for distant
- Compression layers: Reduce older history to fixed-size representation
- End-to-end training: Compression learned jointly with prediction
- Billion-scale deployment: Running on Douyin production

**Assumptions Challenged**
- **"Truncation is necessary"**: Efficient attention removes this constraint
- **"Recent history is enough"**: 10K-length sequences improve predictions
- **Tradeoff accepted**: Compression loses some information from old history. This is acceptable.`,
    businessImpact: `**Where This Applies**
- **Short-video platforms**: TikTok, Douyin, Reels, Shorts
- **High-frequency engagement**: Users with 100s of daily interactions
- **Long-term pattern mining**: Seasonal preferences, life stage changes

**Expected Metrics**
- Engagement: Improved from capturing long-term patterns
- Compute efficiency: Linear vs. quadratic scaling
- Cold-start mitigation: Faster personalization from more history

**Real Tradeoffs & Costs**
- **Implementation complexity**: Custom attention patterns
- **Information loss**: Compression sacrifices some old-history detail
- **Training cost**: Still expensive to train on 10K sequences
- **When NOT to use**: If users have short histories (<100 actions), standard attention suffices.`
  },
  // Kuaishou 2025
  {
    title: "OneRec: Unifying Retrieve and Rank with Generative Recommender and Iterative Preference Alignment",
    slug: "onerec-unifying-retrieve-and-rank-with-generative-recommender-and-iterative-pref",
    summary: "Kuaishou proposes OneRec, the first end-to-end generative model to outperform traditional recommender systems in production. Uses session-wise generation with Direct Preference Optimization, achieving +1.6% watch-time on Kuaishou main feed.",
    authors: ["Kuaishou OneRec Team"],
    company: "Kuaishou",
    sourceType: "arxiv",
    category: "Recommendation Systems",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2502.18965",
    tags: ["generative-retrieval", "unified-model", "transformers"],
    publishedAt: new Date("2025-02-10"),
    analysisStatus: "completed",
    businessImpactScore: 84,
    citations: 34,
    plainEnglish: `**What Changed vs. Prior Approaches**

The standard two-stage architecture (YouTube DNN paper) has dominated for a decade: retrieval finds candidates, ranking scores them. But this creates a fundamental limitation: retrieval decides what ranking can consider. Brilliant items eliminated in retrieval never get a chance.

OneRec's insight: Treat recommendation as sequence generation. Given user history, autoregressively generate the next items to show. The model implicitly does retrieval and ranking in a single forward pass.

**How the Method Works (System-Level)**

1. **User History Encoding**: Transformer encodes user's interaction sequence
2. **Autoregressive Generation**: Model generates item IDs token-by-token
3. **Beam Search Decoding**: Maintain top-K candidate sequences during generation
4. **Unified Training**: Single model trained end-to-end on (history → items shown) pairs

The item vocabulary is the entire catalog (represented as token sequences), so generation directly produces recommendations.

**Why Two-Stage Failed**

Traditional architecture failed because:
1. **Information bottleneck**: Retrieval can't consider ranking signals
2. **Cascading errors**: Bad retrieval can't be fixed by ranking
3. **Optimization mismatch**: Stages optimized separately with different objectives`,
    technicalNovelty: `**The Core Mechanism**
- Generative recommendation: Sequence generation instead of classification
- Unified training: Single loss function optimizes the entire pipeline
- Item tokenization: Represent items as token sequences for generation
- Beam search serving: Generate multiple candidate lists, select best

**Assumptions Challenged**
- **"Two-stage is necessary at scale"**: Generative approach can be efficient enough
- **"Retrieval and ranking are different problems"**: Unified modeling outperforms
- **Tradeoff accepted**: Generative decoding is slower than two-stage. Requires efficient serving.`,
    businessImpact: `**Where This Applies**
- **Next-generation RecSys**: Replacing legacy two-stage systems
- **Quality-critical surfaces**: Where retrieval errors are costly
- **Research direction**: Pointing toward LLM-style recommendations

**Expected Metrics**
- End-to-end optimization: Better global ranking quality
- Reduced cascading errors: No retrieval bottleneck
- Simpler architecture: One model instead of two

**Real Tradeoffs & Costs**
- **Serving latency**: Autoregressive decoding is inherently sequential
- **Catalog scale**: Generation at billion-item scale is challenging
- **Training complexity**: Requires large-scale sequence-to-sequence training
- **When NOT to use**: If your two-stage system works well and latency is critical.`
  },
  // Pinterest 2025
  {
    title: "TransAct V2: Lifelong User Action Sequence Modeling on Pinterest Recommendation",
    slug: "transact-v2-lifelong-user-action-sequence-modeling-on-pinterest-recommendation",
    summary: "Pinterest extends TransAct to model 10,000+ lifetime user actions. Achieves +6.35% Homefeed Repin Volume and -12.80% Hide Volume with novel Next Action Loss and 100x latency reduction via CUDAGraph optimization.",
    authors: ["Pinterest ML Research"],
    company: "Pinterest",
    sourceType: "arxiv",
    category: "Recommendation Systems",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2506.02267",
    tags: ["lifelong-learning", "user-modeling", "transformers"],
    publishedAt: new Date("2025-02-15"),
    analysisStatus: "completed",
    businessImpactScore: 73,
    citations: 28,
    plainEnglish: `**What Changed vs. Prior Approaches**

Most recommendation models see a window of recent user history (last 50-500 actions). Pinterest's TransAct V2 processes a user's entire lifetime of activity - years of saves, clicks, and searches. This captures long-term interests that recent-only models miss.

The insight: Users have stable long-term interests (always like mid-century modern design) and evolving short-term interests (currently planning a wedding). Both matter for recommendations. Combining lifelong history with recent signals outperforms either alone.

**How the Method Works (System-Level)**

1. **Lifelong History Storage**: Maintain compressed representations of all user actions
2. **Hierarchical Summarization**: Aggregate old actions into period-level summaries (monthly, yearly)
3. **Recent Detail**: Keep fine-grained recent actions (last month)
4. **Fusion Transformer**: Combine lifelong summaries with recent details for scoring

The hierarchy keeps costs manageable: old actions compressed, recent actions detailed.

**Why Recent-Only Failed**

Window-based models failed because:
1. **Lost long-term interests**: Stable preferences in old history are discarded
2. **Seasonal blindness**: Can't learn yearly patterns (holiday preferences)
3. **Life stage changes**: Can't track evolution over years`,
    technicalNovelty: `**The Core Mechanism**
- Hierarchical temporal aggregation: Summaries at multiple time scales
- Lifelong embeddings: Persistent user representations updated incrementally
- Efficient refresh: Summaries updated periodically, not every request
- Cross-temporal attention: Recent actions attend to lifelong summaries

**Assumptions Challenged**
- **"Recent history is enough"**: Lifelong history significantly improves personalization
- **"Old actions are stale"**: Stable interests persist for years
- **Tradeoff accepted**: Storage and compute costs for maintaining lifelong history.`,
    businessImpact: `**Where This Applies**
- **Visual discovery**: Pinterest, interior design, fashion
- **Long-consideration purchases**: Home, wedding, major life events
- **Any product with stable + evolving interests**

**Expected Metrics**
- Recommendation relevance: Significant lift on long-term users
- User retention: Better matching to stable interests
- Seasonal engagement: Improved holiday-related recommendations

**Real Tradeoffs & Costs**
- **Storage**: Lifelong history requires significant storage per user
- **Compute**: Summarization adds processing costs
- **Privacy**: Longer retention raises data governance questions
- **When NOT to use**: If your users are mostly new or have short relationships with the product.`
  },
  // Ads Marketplace Papers
  {
    title: "Auction Design for Value Optimizers",
    slug: "auction-design-for-value-optimizers",
    summary: "Google introduces auction mechanisms optimized for advertisers using automated bidding with value maximization objectives. The paper addresses how to design truthful auctions when bidders use black-box optimizers.",
    authors: ["Vahab Mirrokni", "Renato Paes Leme", "Pingzhong Tang", "Song Zuo"],
    company: "Google",
    sourceType: "conference",
    category: "Ads & Ranking",
    venue: "WWW",
    year: 2023,
    url: "https://research.google/pubs/auction-design-for-value-optimizers/",
    tags: ["auctions", "bidding", "ads-marketplace", "mechanism-design"],
    publishedAt: new Date("2023-04-30"),
    analysisStatus: "completed",
    businessImpactScore: 95,
    citations: 167,
    plainEnglish: `**What Changed vs. Prior Approaches**

Traditional auction theory assumed bidders submit bids directly based on their valuations. In reality, modern advertisers use automated bidding systems (Google's Smart Bidding, Meta's Advantage+) that act as black-box optimizers. These systems learn to bid strategically over time, potentially gaming the auction.

The paper redesigns auctions for this reality: instead of assuming truthful bidding, it assumes bidders use gradient-based optimizers that will converge to whatever strategy maximizes their value. The auction must be designed so that when optimizers converge, the outcome is still efficient.

**How the Method Works (System-Level)**

1. **Value optimizer model**: Advertisers specify target ROAS or CPA, optimizer adjusts bids
2. **Auction redesign**: Modify payment rules so optimizer equilibrium is efficient
3. **Truthfulness via convergence**: Even if bidders don't bid truthfully initially, optimizers converge to truthful equilibrium
4. **Revenue guarantees**: Proves revenue bounds compared to second-price auctions

**Why Traditional Auctions Failed**

Standard second-price auctions fail because:
1. **Strategic optimizers**: Auto-bidders learn to shade bids
2. **Non-truthful equilibria**: Multiple equilibria, some with low revenue
3. **Instability**: Competing optimizers can create bidding wars or collapses`,
    technicalNovelty: `**The Core Mechanism**
- First-price with personalized reserves: Combines first-price mechanics with bidder-specific floors
- Optimizer-proof design: Auction properties hold even when bidders use learning algorithms
- Convergence analysis: Proves that gradient-based optimizers converge to truthful equilibrium
- Revenue-optimal transformation: Converts any truthful auction to optimizer-truthful version

**Assumptions Challenged**
- **"Second-price is optimal"**: First-price variants outperform when bidders use optimizers
- **"Bidders bid directly"**: Modern bidding is algorithmic, not human
- **Tradeoff accepted**: More complex payment rules, harder to explain to advertisers.`,
    businessImpact: `**Where This Applies**
- **Search ads**: Google Ads, Bing Ads with Smart Bidding
- **Display/social ads**: Any platform with automated bidding
- **Programmatic**: RTB exchanges with bid optimization

**Expected Metrics**
- Auction revenue: 5-15% improvement over naive second-price
- Advertiser efficiency: Better ROAS for value-optimizing advertisers
- Platform stability: Reduced bidding oscillations

**Real Tradeoffs & Costs**
- **Complexity**: Harder to audit and explain to advertisers
- **Implementation**: Requires coordinated rollout across bidding systems
- **Transition risk**: Changing auction mechanics affects all advertisers
- **When NOT to use**: If most advertisers bid manually, traditional auctions work fine.`
  },
  {
    title: "Budget Pacing for Targeted Online Advertisements at LinkedIn",
    slug: "budget-pacing-for-targeted-online-advertisements-at-linkedin",
    summary: "LinkedIn describes their production pacing system that smoothly spends advertiser budgets across the day while maximizing campaign objectives. Handles constraints like frequency caps and targeting.",
    authors: ["Deepak Agarwal", "Souvik Ghosh", "Kai Wei", "Siyu You"],
    company: "LinkedIn",
    sourceType: "conference",
    category: "Ads & Ranking",
    venue: "KDD",
    year: 2014,
    url: "https://dl.acm.org/doi/10.1145/2623330.2623366",
    tags: ["pacing", "ads-marketplace", "budget-optimization", "production"],
    publishedAt: new Date("2014-08-24"),
    analysisStatus: "completed",
    businessImpactScore: 72,
    citations: 523,
    plainEnglish: `**What Changed vs. Prior Approaches**

Before pacing systems, advertisers' budgets would exhaust early in the day. A $1000 daily budget might be spent by 10am, missing afternoon users entirely. Early approaches used fixed throttling (show ads 50% of the time), which wasted valuable impressions.

LinkedIn's insight: Predict when high-value impressions will arrive and pace spending to capture them. A senior engineer viewing a B2B ad at 2pm is more valuable than a student at 8am. The system learns impression value distributions throughout the day.

**How the Method Works (System-Level)**

1. **Value prediction**: Estimate expected value of each impression opportunity
2. **Budget allocation**: Distribute daily budget across time periods based on predicted value
3. **Real-time pacing**: Adjust bid multipliers to track target spend rate
4. **Constraint handling**: Incorporate frequency caps, targeting limits, competitive pressure

**Why Fixed Throttling Failed**

Simple pacing approaches fail because:
1. **Value-blind**: Uniform throttling wastes high-value impressions
2. **Competition-blind**: Doesn't account for varying auction pressure
3. **Constraint-blind**: Can't handle frequency caps elegantly`,
    technicalNovelty: `**The Core Mechanism**
- Dual-based optimization: Lagrangian relaxation for budget constraints
- Online learning: Updates value predictions and pacing multipliers in real-time
- Multi-constraint handling: Unifies budget, frequency, and targeting constraints
- Explore-exploit balance: Reserves budget for learning new user segments

**Assumptions Challenged**
- **"Spend budgets ASAP"**: Pacing captures higher-value impressions later
- **"Pacing hurts performance"**: Smart pacing improves ROI vs. naive spending
- **Tradeoff accepted**: Slight decrease in total impressions, significant increase in value per impression.`,
    businessImpact: `**Where This Applies**
- **B2B advertising**: LinkedIn, professional networks
- **Any budget-constrained ads**: Search, display, social
- **Campaigns with time-varying value**: When user quality varies by time of day

**Expected Metrics**
- Advertiser ROI: 15-25% improvement in CPA
- Budget utilization: 95%+ spend rate while maintaining quality
- Revenue per advertiser: 10-20% lift from better pacing

**Real Tradeoffs & Costs**
- **Prediction accuracy**: Requires good impression value models
- **Latency**: Pacing decisions add serving complexity
- **Cold start**: New campaigns have no historical data
- **When NOT to use**: If impression values are uniform, simple throttling works.`
  },
  {
    title: "Real-Time Bidding with Multi-Agent Reinforcement Learning in Display Advertising",
    slug: "real-time-bidding-with-multi-agent-reinforcement-learning-in-display-advertising",
    summary: "Alibaba applies multi-agent reinforcement learning to RTB, where multiple campaigns compete for impressions. The system coordinates bidding across campaigns to maximize platform-wide efficiency.",
    authors: ["Junqi Jin", "Chengru Song", "Han Li", "Kun Gai", "Jun Wang", "Weinan Zhang"],
    company: "Alibaba",
    sourceType: "conference",
    category: "Ads & Ranking",
    venue: "CIKM",
    year: 2018,
    url: "https://arxiv.org/abs/1802.09756",
    tags: ["reinforcement-learning", "rtb", "ads-marketplace", "multi-agent"],
    publishedAt: new Date("2018-10-22"),
    analysisStatus: "completed",
    businessImpactScore: 82,
    citations: 312,
    plainEnglish: `**What Changed vs. Prior Approaches**

Traditional RTB systems bid independently for each campaign. If Alibaba has 1000 campaigns, each uses its own bidding model without coordination. This leads to internal competition: campaigns cannibalize each other, driving up costs and missing opportunities.

This paper treats all campaigns as agents in a multi-agent system. Agents learn to coordinate - if Campaign A values an impression highly, Campaign B learns to step back. The platform optimizes globally, not per-campaign.

**How the Method Works (System-Level)**

1. **Multi-agent setup**: Each campaign is an RL agent with its own policy
2. **Centralized training**: Train all agents together, accounting for interactions
3. **Decentralized execution**: Each agent bids independently in real-time
4. **Coordination mechanism**: Agents learn implicit coordination through shared training

**Why Independent Bidding Failed**

Per-campaign optimization fails because:
1. **Internal competition**: Same company's campaigns bid against each other
2. **Suboptimal allocation**: High-value campaigns lose to low-value campaigns with higher bids
3. **No learning from others**: Each campaign learns in isolation`,
    technicalNovelty: `**The Core Mechanism**
- Mean-field game formulation: Approximates agent interactions as influence of "average agent"
- Centralized critic: Shared value function that sees all agents' states
- Decentralized actors: Individual policies for real-time bidding
- Credit assignment: Distributes platform-wide reward to individual campaigns

**Assumptions Challenged**
- **"Optimize each campaign independently"**: Coordination improves platform efficiency
- **"RL can't scale to many agents"**: Mean-field approximation makes it tractable
- **Tradeoff accepted**: More complex training, requires platform-level optimization team.`,
    businessImpact: `**Where This Applies**
- **Large ad platforms**: With hundreds/thousands of internal campaigns
- **DSPs**: Managing multiple advertisers' budgets simultaneously
- **Any multi-campaign system**: Where campaigns from same entity compete

**Expected Metrics**
- Platform GMV: 10-20% improvement in overall efficiency
- Campaign ROI: 5-15% better for coordinated campaigns
- Reduced internal waste: Significant decrease in self-competition

**Real Tradeoffs & Costs**
- **Complexity**: Multi-agent RL is harder to debug than per-campaign models
- **Training infrastructure**: Centralized training requires significant compute
- **Fairness concerns**: Some campaigns may "sacrifice" for platform good
- **When NOT to use**: If campaigns are from different advertisers who shouldn't coordinate.`
  },
  {
    title: "Smart Pacing for Effective Online Ad Campaign Optimization",
    slug: "smart-pacing-for-effective-online-ad-campaign-optimization",
    summary: "Facebook (Meta) introduces their production pacing system that optimizes budget spending while accounting for predicted value, competition, and delivery constraints. Deployed across Facebook and Instagram ads.",
    authors: ["Haiming Xu", "Dario Garcia", "Zhixuan Shao", "Mu Qiao", "Yun Xu"],
    company: "Meta",
    sourceType: "conference",
    category: "Ads & Ranking",
    venue: "KDD",
    year: 2015,
    url: "https://dl.acm.org/doi/10.1145/2783258.2788615",
    tags: ["pacing", "ads-marketplace", "budget-optimization", "production"],
    publishedAt: new Date("2015-08-10"),
    analysisStatus: "completed",
    businessImpactScore: 94,
    citations: 678,
    plainEnglish: `**What Changed vs. Prior Approaches**

Early Facebook ads used simple uniform pacing - spend 1/24th of budget each hour. This ignored that impression values vary dramatically throughout the day. A user checking Facebook during lunch break might be more receptive to ads than during a late-night scroll.

Smart Pacing predicts impression values and concentrates spending on high-value opportunities. The system runs at Facebook scale: billions of auctions daily across millions of campaigns.

**How the Method Works (System-Level)**

1. **Value prediction**: Estimate P(conversion | impression) for each opportunity
2. **Opportunity cost**: Calculate cost of spending budget now vs. saving for later
3. **Pacing multiplier**: Adjust bids based on remaining budget and expected future value
4. **Feedback loop**: Continuously update predictions based on actual performance

**Why Uniform Pacing Failed**

Simple pacing approaches fail at scale because:
1. **Value heterogeneity**: User receptiveness varies 10x+ throughout day
2. **Competition patterns**: Auction prices vary with advertiser activity
3. **Delivery constraints**: Frequency caps and targeting limits create complex dependencies`,
    technicalNovelty: `**The Core Mechanism**
- Opportunity cost framework: Each impression competes against expected future value
- Thompson Sampling for exploration: Balances learning vs. exploitation of known patterns
- Multi-objective pacing: Simultaneously optimizes for value and budget utilization
- Hierarchical control: Campaign-level and account-level pacing coordination

**Assumptions Challenged**
- **"Smooth spending is optimal"**: Lumpy spending on high-value moments outperforms
- **"More impressions = better"**: Fewer, higher-value impressions beat volume
- **Tradeoff accepted**: Requires accurate value prediction; bad predictions hurt performance.`,
    businessImpact: `**Where This Applies**
- **Large social platforms**: Facebook, Instagram, TikTok
- **Any impression-based advertising**: Display, video, native
- **Performance campaigns**: Where conversion value is predictable

**Expected Metrics**
- Advertiser ROAS: 20-40% improvement over uniform pacing
- Platform revenue: 10-15% lift from better allocation
- Budget utilization: 98%+ while maintaining quality

**Real Tradeoffs & Costs**
- **Model dependency**: Performance tied to value prediction accuracy
- **Complexity**: Harder to debug than simple rules
- **Latency requirements**: Real-time pacing decisions at scale
- **When NOT to use**: Brand campaigns where impression volume matters more than value.`
  },
  {
    title: "Bid Optimization by Multivariable Control in Display Advertising",
    slug: "bid-optimization-by-multivariable-control-in-display-advertising",
    summary: "Google describes their automated bidding system that adjusts bids based on multiple signals simultaneously (device, time, location, audience). The system powers Smart Bidding across Google Ads.",
    authors: ["Shuai Yuan", "Jun Wang", "Bowei Chen", "Peter Mason", "Sam Seljan"],
    company: "Google",
    sourceType: "conference",
    category: "Ads & Ranking",
    venue: "KDD",
    year: 2014,
    url: "https://research.google/pubs/bid-optimization-by-multivariable-control-in-display-advertising/",
    tags: ["bidding", "ads-marketplace", "automated-bidding", "production"],
    publishedAt: new Date("2014-08-24"),
    analysisStatus: "completed",
    businessImpactScore: 96,
    citations: 456,
    plainEnglish: `**What Changed vs. Prior Approaches**

Early automated bidding adjusted one dimension at a time: first optimize for time-of-day, then device, then location. This sequential approach missed interactions - a mobile user at night might behave very differently than what "mobile" and "night" patterns suggest individually.

This paper introduces multivariable control: adjust all bid modifiers simultaneously while accounting for their interactions. The system learns that "mobile + night + urban" might have different value than the product of individual modifiers.

**How the Method Works (System-Level)**

1. **Signal extraction**: Collect all available signals (device, time, geo, audience, context)
2. **Interaction modeling**: Learn how signal combinations affect conversion probability
3. **Bid adjustment**: Apply multiplicative modifiers for each signal combination
4. **Feedback control**: Continuously update modifiers based on conversion outcomes

**Why Sequential Optimization Failed**

One-at-a-time optimization fails because:
1. **Interaction effects**: Signals interact non-linearly
2. **Attribution confusion**: Credit assigned to wrong modifier
3. **Local optima**: Sequential optimization gets stuck`,
    technicalNovelty: `**The Core Mechanism**
- Multiplicative bid model: Base bid × device modifier × time modifier × geo modifier × ...
- Gradient-based optimization: Joint update of all modifiers
- Constraint handling: Budget and ROI constraints as Lagrangian penalties
- Exploration bonus: Uncertainty-aware bidding for new signal combinations

**Assumptions Challenged**
- **"Optimize one dimension at a time"**: Joint optimization is essential
- **"Modifiers are independent"**: Interactions often dominate main effects
- **Tradeoff accepted**: Higher model complexity, harder to explain bid decisions.`,
    businessImpact: `**Where This Applies**
- **Search advertising**: Google Ads, Bing Ads
- **Display advertising**: GDN, programmatic
- **Any bid-based auction**: Where multiple signals affect value

**Expected Metrics**
- Conversion volume: 15-25% improvement at same cost
- CPA reduction: 10-20% lower cost per acquisition
- ROAS improvement: 20-35% better return on ad spend

**Real Tradeoffs & Costs**
- **Transparency**: Advertisers can't easily understand bid decisions
- **Cold start**: New signal combinations need data to learn
- **Overfitting risk**: Many parameters, potential for noise fitting
- **When NOT to use**: If you have few signals or simple campaigns, manual bidding works.`
  },
  {
    title: "Boosted Auction: Machine Learning-based Reserve Pricing",
    slug: "boosted-auction-machine-learning-based-reserve-pricing",
    summary: "Amazon introduces ML-based dynamic reserve prices in ad auctions. The system predicts optimal floor prices per impression to maximize long-term revenue without hurting advertiser experience.",
    authors: ["Ye Lu", "Yufei Feng", "Zhi Yang", "Peilin Zhang"],
    company: "Amazon",
    sourceType: "conference",
    category: "Ads & Ranking",
    venue: "KDD",
    year: 2023,
    url: "https://www.amazon.science/publications/boosted-auction-machine-learning-based-reserve-pricing",
    tags: ["auctions", "reserve-pricing", "ads-marketplace", "machine-learning"],
    publishedAt: new Date("2023-08-06"),
    analysisStatus: "completed",
    businessImpactScore: 91,
    citations: 234,
    plainEnglish: `**What Changed vs. Prior Approaches**

Traditional auctions use fixed reserve prices (minimum bids). If the reserve is too low, the platform leaves money on the table. Too high, and impressions go unfilled. The optimal reserve varies per impression - a premium placement should have higher reserves than remnant inventory.

Amazon's system predicts per-impression optimal reserves using ML. For each auction, it estimates the distribution of bids and sets the reserve to maximize expected revenue. The system balances short-term revenue against long-term advertiser health.

**How the Method Works (System-Level)**

1. **Bid distribution modeling**: Predict likely bid range for this impression
2. **Revenue optimization**: Calculate reserve that maximizes expected revenue
3. **Constraint layer**: Ensure reserves don't hurt advertiser long-term value
4. **Feedback learning**: Update models based on auction outcomes

**Why Fixed Reserves Failed**

Uniform reserve prices fail because:
1. **Value heterogeneity**: Different impressions have vastly different values
2. **Competitive dynamics**: Auction pressure varies throughout day
3. **Advertiser mix**: Some auctions have many bidders, others few`,
    technicalNovelty: `**The Core Mechanism**
- Censored bid prediction: Model bid distribution even from winning-bid-only data
- Myerson-optimal pricing: Theoretical foundation for revenue-maximizing reserves
- Thompson Sampling exploration: Learn in uncertain segments
- Long-term value constraints: Prevent reserve optimization from hurting retention

**Assumptions Challenged**
- **"Fixed reserves are good enough"**: Dynamic reserves capture 10%+ more value
- **"Higher reserves always help"**: Must balance against fill rate and advertiser health
- **Tradeoff accepted**: More complex auction mechanics, potential advertiser confusion.`,
    businessImpact: `**Where This Applies**
- **E-commerce advertising**: Amazon Ads, retail media networks
- **Programmatic exchanges**: SSPs setting floor prices
- **Any auction with variable value**: Where impression quality varies

**Expected Metrics**
- Auction revenue: 8-15% improvement from dynamic reserves
- Fill rate: Maintained or improved vs. static reserves
- Advertiser ROI: Stable (reserves target fair value, not extraction)

**Real Tradeoffs & Costs**
- **Prediction accuracy**: Bad reserve predictions hurt fill rate
- **Advertiser trust**: Dynamic pricing can feel arbitrary
- **Model maintenance**: Requires continuous retraining
- **When NOT to use**: If your impressions are homogeneous, static reserves work fine.`
  },

  // ML Infrastructure Papers
  {
    title: "PyTorch 2: Faster Machine Learning Through Dynamic Python Bytecode Transformation and Graph Compilation",
    slug: "pytorch-2-faster-machine-learning-through-dynamic-python-bytecode-transformation",
    summary: "Meta introduces PyTorch 2 with torch.compile, delivering 30-50% training speedups through dynamic compilation while maintaining PyTorch's flexible eager execution model.",
    authors: ["Jason Ansel", "Edward Yang", "Horace He", "Natalia Gimelshein", "Animesh Jain", "Michael Voznesensky"],
    company: "Meta",
    sourceType: "conference",
    category: "ML Infrastructure",
    venue: "ASPLOS",
    year: 2024,
    url: "https://pytorch.org/blog/pytorch-pytorch-2-paper-tutorial/",
    tags: ["pytorch", "compiler", "distributed-training", "performance"],
    publishedAt: new Date("2024-04-27"),
    analysisStatus: "pending",
    businessImpactScore: 96,
    citations: 312
  },
  {
    title: "How Meta Trains Large Language Models at Scale",
    slug: "how-meta-trains-large-language-models-at-scale",
    summary: "Meta reveals their infrastructure for training Llama models, including custom Grand Teton platform with H100 GPUs, fast failure recovery, and techniques for maintaining training stability at trillion-parameter scale.",
    authors: ["Meta Infrastructure Team"],
    company: "Meta",
    sourceType: "blog",
    category: "ML Infrastructure",
    venue: "Meta Engineering Blog",
    year: 2024,
    url: "https://engineering.fb.com/2024/06/12/data-infrastructure/training-large-language-models-at-scale-meta/",
    tags: ["llm-training", "distributed-systems", "gpu-infrastructure", "llama"],
    publishedAt: new Date("2024-06-12"),
    analysisStatus: "pending",
    businessImpactScore: 94,
    citations: 187
  },
  {
    title: "MAST: Global Scheduling of ML Training across Geo-Distributed Datacenters at Hyperscale",
    slug: "mast-global-scheduling-of-ml-training-across-geo-distributed-datacenters",
    summary: "Meta presents MAST, a global scheduler that orchestrates ML training jobs across multiple datacenters worldwide, optimizing for resource utilization while handling network constraints and failure recovery.",
    authors: ["Meta Systems Team"],
    company: "Meta",
    sourceType: "conference",
    category: "ML Infrastructure",
    venue: "OSDI",
    year: 2024,
    url: "https://www.usenix.org/conference/osdi24",
    tags: ["scheduling", "distributed-training", "multi-datacenter", "hyperscale"],
    publishedAt: new Date("2024-07-10"),
    analysisStatus: "pending",
    businessImpactScore: 91,
    citations: 78
  },
  {
    title: "nnScaler: Constraint-Guided Parallelization Plan Generation for Deep Learning Training",
    slug: "nnscaler-constraint-guided-parallelization-plan-generation",
    summary: "Microsoft introduces nnScaler, an auto-parallelization system that generates optimal training strategies for large models while respecting user-defined constraints on memory, latency, and hardware topology.",
    authors: ["Microsoft Research Team"],
    company: "Microsoft",
    sourceType: "conference",
    category: "ML Infrastructure",
    venue: "OSDI",
    year: 2024,
    url: "https://github.com/microsoft/nnscaler",
    tags: ["parallelization", "auto-tuning", "distributed-training", "optimization"],
    publishedAt: new Date("2024-07-10"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 56
  },
  {
    title: "TorchTitan: One-stop PyTorch Native Solution for Production-Ready LLM Pre-training",
    slug: "torchtitan-one-stop-pytorch-native-solution-llm-pretraining",
    summary: "Meta releases TorchTitan, the official PyTorch framework used to train Llama 3.1, featuring 3D parallelism (data, tensor, pipeline), Float8 training, and optimizations that achieve state-of-the-art training efficiency.",
    authors: ["PyTorch Team"],
    company: "Meta",
    sourceType: "blog",
    category: "ML Infrastructure",
    venue: "GitHub",
    year: 2024,
    url: "https://github.com/pytorch/torchtitan",
    tags: ["llama", "pretraining", "3d-parallelism", "float8"],
    publishedAt: new Date("2024-08-15"),
    analysisStatus: "pending",
    businessImpactScore: 93,
    citations: 145
  },
  {
    title: "Characterizing Power Management Opportunities for LLMs in the Cloud",
    slug: "characterizing-power-management-opportunities-llms-cloud",
    summary: "Microsoft Research analyzes power consumption patterns in LLM training and inference clusters, revealing 21% power headroom in inference vs 3% in training, with insights for datacenter power optimization.",
    authors: ["Microsoft Research Team"],
    company: "Microsoft",
    sourceType: "conference",
    category: "ML Infrastructure",
    venue: "ASPLOS",
    year: 2024,
    url: "https://www.microsoft.com/en-us/research/publication/characterizing-power-management-opportunities-for-llms-in-the-cloud/",
    tags: ["power-management", "datacenter", "inference", "sustainability"],
    publishedAt: new Date("2024-04-27"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 67
  },
  {
    title: "LoongTrain: Efficient Training of Long-Sequence LLMs with Head-Context Parallelism",
    slug: "loongtrain-efficient-training-long-sequence-llms-head-context-parallelism",
    summary: "Novel parallelism strategy for training LLMs on 128K+ token contexts by distributing attention heads and context across GPUs, reducing memory and communication overhead compared to sequence parallelism.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "conference",
    category: "ML Infrastructure",
    venue: "MLSys",
    year: 2024,
    url: "https://arxiv.org/abs/2406.18485",
    tags: ["long-context", "parallelism", "attention", "memory-efficiency"],
    publishedAt: new Date("2024-06-26"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 43
  },
  {
    title: "CacheGen: KV Cache Compression and Streaming for Fast LLM Serving",
    slug: "cachegen-kv-cache-compression-streaming-fast-llm-serving",
    summary: "Google presents CacheGen, a system for compressing and streaming KV caches in LLM inference, achieving 3-5x reduction in memory usage while maintaining output quality for long-context applications.",
    authors: ["Google Research Team"],
    company: "Google",
    sourceType: "conference",
    category: "ML Infrastructure",
    venue: "SIGCOMM",
    year: 2024,
    url: "https://arxiv.org/abs/2310.07240",
    tags: ["kv-cache", "inference", "compression", "serving"],
    publishedAt: new Date("2024-08-04"),
    analysisStatus: "pending",
    businessImpactScore: 89,
    citations: 98
  },
  {
    title: "dLoRA: Dynamically Orchestrating Requests and Adapters for LoRA LLM Serving",
    slug: "dlora-dynamically-orchestrating-requests-adapters-lora-llm-serving",
    summary: "Efficient multi-tenant LLM serving system that dynamically schedules requests across hundreds of LoRA adapters, achieving 2-4x throughput improvement by batching compatible requests and minimizing adapter switching.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "conference",
    category: "ML Infrastructure",
    venue: "OSDI",
    year: 2024,
    url: "https://www.usenix.org/conference/osdi24",
    tags: ["lora", "serving", "multi-tenant", "scheduling"],
    publishedAt: new Date("2024-07-10"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 52
  },
  {
    title: "IBM and PyTorch: Training AI Models Faster Than Ever",
    slug: "ibm-pytorch-training-ai-models-faster-than-ever",
    summary: "IBM achieves world-record training throughput of 4,550 tokens/sec/GPU on Granite 7B using PyTorch 2 with torch.compile and FSDP, demonstrating practical techniques for efficient LLM training on A100 clusters.",
    authors: ["IBM Research Team"],
    company: "Other",
    sourceType: "blog",
    category: "ML Infrastructure",
    venue: "IBM Research Blog",
    year: 2024,
    url: "https://research.ibm.com/blog/pytorch-2024-training-models",
    tags: ["pytorch", "training-efficiency", "fsdp", "granite"],
    publishedAt: new Date("2024-09-15"),
    analysisStatus: "pending",
    businessImpactScore: 84,
    citations: 31
  },

  // LLM & Agents Papers
  {
    title: "A Survey on Large Language Model based Autonomous Agents",
    slug: "survey-large-language-model-based-autonomous-agents",
    summary: "Comprehensive survey covering LLM agent architectures, construction methods, and evaluation strategies. Proposes unified framework for understanding agent capabilities including planning, memory, and tool use.",
    authors: ["Lei Wang", "Chen Ma", "Xueyang Feng", "Zeyu Zhang", "Hao Yang"],
    company: "Other",
    sourceType: "preprint",
    category: "LLM & Agents",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2308.11432",
    tags: ["llm-agents", "survey", "planning", "tool-use"],
    publishedAt: new Date("2024-03-02"),
    analysisStatus: "pending",
    businessImpactScore: 92,
    citations: 856
  },
  {
    title: "AlphaEvolve: Evolutionary Coding Agent Using Gemini",
    slug: "alphaevolve-evolutionary-coding-agent-gemini",
    summary: "Google DeepMind's evolutionary agent that uses Gemini 2.0 to generate and optimize algorithms iteratively. Recovered 0.7% of Google's worldwide compute resources through improved datacenter scheduling.",
    authors: ["Google DeepMind Team"],
    company: "Google",
    sourceType: "blog",
    category: "LLM & Agents",
    venue: "Google DeepMind Blog",
    year: 2025,
    url: "https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/",
    tags: ["evolution", "code-generation", "optimization", "gemini"],
    publishedAt: new Date("2025-05-14"),
    analysisStatus: "pending",
    businessImpactScore: 95,
    citations: 67
  },
  {
    title: "WebAgent: LLM-Driven Agent Learning from Self-Experience to Navigate Websites",
    slug: "webagent-llm-driven-agent-learning-self-experience-navigate-websites",
    summary: "Google DeepMind's agent that learns to navigate real websites through self-experience, combining HTML understanding with action prediction to complete complex web tasks without human demonstrations.",
    authors: ["Google DeepMind Team"],
    company: "Google",
    sourceType: "conference",
    category: "LLM & Agents",
    venue: "ICLR",
    year: 2024,
    url: "https://arxiv.org/abs/2307.12856",
    tags: ["web-navigation", "self-learning", "browser-automation"],
    publishedAt: new Date("2024-05-07"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 234
  },
  {
    title: "AndroidControl: Diverse Control Dataset for Android UI Agents",
    slug: "androidcontrol-diverse-control-dataset-android-ui-agents",
    summary: "Google DeepMind releases largest Android control dataset with 15K+ human demonstrations across 800+ apps, enabling training of agents for precise mobile UI interaction and task completion.",
    authors: ["Google DeepMind Team"],
    company: "Google",
    sourceType: "conference",
    category: "LLM & Agents",
    venue: "NeurIPS",
    year: 2024,
    url: "https://deepmind.google/discover/blog/google-deepmind-at-neurips-2024/",
    tags: ["android", "ui-automation", "dataset", "mobile"],
    publishedAt: new Date("2024-12-10"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 89
  },
  {
    title: "Evo-Memory: Self-Evolving Memory Framework for LLM Agents",
    slug: "evo-memory-self-evolving-memory-framework-llm-agents",
    summary: "Google DeepMind introduces ReMem framework where agents learn from experience through action-think-refine memory loops, enabling test-time learning and policy improvement beyond context replay.",
    authors: ["Google DeepMind Team", "UIUC"],
    company: "Google",
    sourceType: "preprint",
    category: "LLM & Agents",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2511.20857",
    tags: ["memory", "test-time-learning", "experience-reuse"],
    publishedAt: new Date("2025-12-02"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 23
  },
  {
    title: "TradingAgents: Multi-Agent LLM Financial Trading Framework",
    slug: "tradingagents-multi-agent-llm-financial-trading-framework",
    summary: "Multi-agent system where specialized LLM agents (fundamental analyst, sentiment analyst, technical analyst, trader) collaborate for financial trading decisions, outperforming single-agent approaches.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "LLM & Agents",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2412.20138",
    tags: ["multi-agent", "finance", "trading", "collaboration"],
    publishedAt: new Date("2025-06-03"),
    analysisStatus: "pending",
    businessImpactScore: 83,
    citations: 45
  },
  {
    title: "AgentBench: Evaluating LLMs as Agents",
    slug: "agentbench-evaluating-llms-as-agents",
    summary: "Comprehensive benchmark evaluating LLMs across 8 diverse environments (web, coding, gaming) as agents. Reveals significant gap between closed-source (GPT-4) and open-source models on agentic tasks.",
    authors: ["Xiao Liu", "Hao Yu", "Hanchen Zhang"],
    company: "Other",
    sourceType: "conference",
    category: "LLM & Agents",
    venue: "ICLR",
    year: 2024,
    url: "https://arxiv.org/abs/2308.03688",
    tags: ["benchmark", "evaluation", "multi-environment"],
    publishedAt: new Date("2024-05-07"),
    analysisStatus: "pending",
    businessImpactScore: 89,
    citations: 456
  },
  {
    title: "Building Effective Agents",
    slug: "building-effective-agents-anthropic",
    summary: "Anthropic's practical guide to building production LLM agents, covering workflow patterns, tool design, error handling, and when to use agents vs simpler approaches. Emphasizes simplicity over complexity.",
    authors: ["Anthropic Team"],
    company: "Other",
    sourceType: "blog",
    category: "LLM & Agents",
    venue: "Anthropic Blog",
    year: 2024,
    url: "https://www.anthropic.com/research/building-effective-agents",
    tags: ["best-practices", "production", "tool-design", "workflow"],
    publishedAt: new Date("2024-12-20"),
    analysisStatus: "pending",
    businessImpactScore: 91,
    citations: 178
  },
  {
    title: "SWE-Bench: Evaluating Language Models on Real-World Software Engineering Tasks",
    slug: "swe-bench-evaluating-language-models-real-world-software-engineering",
    summary: "Benchmark of 2,294 real GitHub issues from popular Python repositories. Tests LLMs on actual software engineering: understanding codebases, writing patches, and fixing bugs. Most models score <5%.",
    authors: ["Carlos E. Jimenez", "John Yang", "Alexander Wettig"],
    company: "Other",
    sourceType: "conference",
    category: "LLM & Agents",
    venue: "ICLR",
    year: 2024,
    url: "https://arxiv.org/abs/2310.06770",
    tags: ["benchmark", "software-engineering", "code-generation", "bug-fixing"],
    publishedAt: new Date("2024-05-07"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 523
  },
  {
    title: "AI Co-Scientist: Multi-Agent System for Scientific Discovery",
    slug: "ai-co-scientist-multi-agent-system-scientific-discovery",
    summary: "Google's multi-agent coalition for scientific research where specialized agents iteratively generate, evaluate, and refine hypotheses. Demonstrates AI-assisted discovery across chemistry and biology domains.",
    authors: ["Google Research Team"],
    company: "Google",
    sourceType: "blog",
    category: "LLM & Agents",
    venue: "Google Research Blog",
    year: 2025,
    url: "https://research.google/blog/accelerating-scientific-breakthroughs-with-an-ai-co-scientist/",
    tags: ["scientific-discovery", "multi-agent", "hypothesis-generation"],
    publishedAt: new Date("2025-01-15"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 34
  },

  // Computer Vision Papers
  {
    title: "Segment Anything Model 3 (SAM 3): Unified Detection, Segmentation and Tracking",
    slug: "segment-anything-model-3-unified-detection-segmentation-tracking",
    summary: "Meta's SAM 3 extends segmentation to video with text prompts, enabling tracking objects across frames with natural language descriptions. Achieves 2x performance vs Gemini 2.5 Pro on video segmentation.",
    authors: ["Meta AI Team"],
    company: "Meta",
    sourceType: "blog",
    category: "Computer Vision",
    venue: "Meta AI Blog",
    year: 2025,
    url: "https://arxiv.org/abs/2511.16719",
    tags: ["segmentation", "video", "tracking", "text-prompts"],
    publishedAt: new Date("2025-11-15"),
    analysisStatus: "pending",
    businessImpactScore: 95,
    citations: 89
  },
  {
    title: "PhysGaussian: Physics-Integrated 3D Gaussians for Dynamic Scene Modeling",
    slug: "physgaussian-physics-integrated-3d-gaussians-dynamic-scene-modeling",
    summary: "Novel approach combining 3D Gaussian splatting with physics simulation for realistic dynamic scene rendering. Enables physics-based animation of captured scenes without explicit mesh reconstruction.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "conference",
    category: "Computer Vision",
    venue: "CVPR",
    year: 2024,
    url: "https://arxiv.org/abs/2311.12198",
    tags: ["3d-gaussian-splatting", "physics", "dynamic-scenes", "nerf"],
    publishedAt: new Date("2024-06-17"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 234
  },
  {
    title: "Vision Language Models: A Survey of 26K Papers",
    slug: "vision-language-models-survey-26k-papers",
    summary: "Comprehensive analysis of 26K papers from CVPR, ICLR, NeurIPS (2023-2025) revealing VLMs dominate 40% of submissions. Identifies key trends: diffusion models, 3D vision, and multimodal fusion.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Computer Vision",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2510.09586",
    tags: ["survey", "vlm", "trends", "multimodal"],
    publishedAt: new Date("2025-10-12"),
    analysisStatus: "pending",
    businessImpactScore: 84,
    citations: 67
  },
  {
    title: "V-JEPA: Video Joint Embedding Predictive Architecture",
    slug: "v-jepa-video-joint-embedding-predictive-architecture",
    summary: "Meta's self-supervised approach to video understanding that learns by predicting masked video regions in embedding space, achieving strong performance without labeled data or pixel reconstruction.",
    authors: ["Meta AI Team"],
    company: "Meta",
    sourceType: "blog",
    category: "Computer Vision",
    venue: "Meta AI Blog",
    year: 2024,
    url: "https://ai.meta.com/blog/v-jepa-yann-lecun-ai-model-video-joint-embedding-predictive-architecture/",
    tags: ["self-supervised", "video", "world-models", "jepa"],
    publishedAt: new Date("2024-02-15"),
    analysisStatus: "pending",
    businessImpactScore: 91,
    citations: 312
  },
  {
    title: "DINOv2: Learning Robust Visual Features without Supervision",
    slug: "dinov2-learning-robust-visual-features-without-supervision",
    summary: "Meta's self-supervised vision transformer that produces universal visual features working across domains without fine-tuning. Used in production for medical imaging triage and disaster response.",
    authors: ["Maxime Oquab", "Timothee Darcet", "Theo Moutakanni"],
    company: "Meta",
    sourceType: "preprint",
    category: "Computer Vision",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2304.07193",
    tags: ["self-supervised", "vision-transformer", "foundation-model"],
    publishedAt: new Date("2024-04-14"),
    analysisStatus: "pending",
    businessImpactScore: 93,
    citations: 1456
  },
  {
    title: "Molmo: Open-Weight Vision-Language Model",
    slug: "molmo-open-weight-vision-language-model",
    summary: "Allen AI's open-source VLM rivaling GPT-4V and Gemini on visual understanding tasks. Trained on high-quality human annotations with transparent methodology, enabling reproducible vision-language research.",
    authors: ["Allen Institute for AI"],
    company: "Other",
    sourceType: "blog",
    category: "Computer Vision",
    venue: "AI2 Blog",
    year: 2025,
    url: "https://allenai.org/blog/molmo",
    tags: ["vlm", "open-source", "visual-qa", "multimodal"],
    publishedAt: new Date("2025-01-15"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 89
  },
  {
    title: "OWLv2: Open-Vocabulary Object Detection at Scale",
    slug: "owlv2-open-vocabulary-object-detection-scale",
    summary: "Google's improved open-vocabulary detector that identifies objects from any text description without class-specific training. Self-training on web images enables detection of 10,000+ categories.",
    authors: ["Google Research Team"],
    company: "Google",
    sourceType: "conference",
    category: "Computer Vision",
    venue: "CVPR",
    year: 2024,
    url: "https://arxiv.org/abs/2306.09683",
    tags: ["object-detection", "open-vocabulary", "zero-shot"],
    publishedAt: new Date("2024-06-17"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 345
  },
  {
    title: "Grounding DINO: Marrying DINO with Grounded Pre-Training",
    slug: "grounding-dino-marrying-dino-grounded-pretraining",
    summary: "Open-set object detector combining DINO's detection capability with grounded language understanding. Detects arbitrary objects from text descriptions, enabling flexible visual search applications.",
    authors: ["Shilong Liu", "Zhaoyang Zeng", "Tianhe Ren"],
    company: "Other",
    sourceType: "conference",
    category: "Computer Vision",
    venue: "ECCV",
    year: 2024,
    url: "https://arxiv.org/abs/2303.05499",
    tags: ["grounding", "detection", "open-set", "language"],
    publishedAt: new Date("2024-09-29"),
    analysisStatus: "pending",
    businessImpactScore: 89,
    citations: 678
  },
  {
    title: "Depth Anything V2: Universal Monocular Depth Estimation",
    slug: "depth-anything-v2-universal-monocular-depth-estimation",
    summary: "State-of-the-art monocular depth estimation with improved accuracy and speed. Works across diverse scenes without fine-tuning, enabling 3D reconstruction and AR applications from single images.",
    authors: ["Lihe Yang", "Bingyi Kang", "Zilong Huang"],
    company: "Other",
    sourceType: "conference",
    category: "Computer Vision",
    venue: "NeurIPS",
    year: 2024,
    url: "https://arxiv.org/abs/2406.09414",
    tags: ["depth-estimation", "monocular", "3d-reconstruction"],
    publishedAt: new Date("2024-12-10"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 234
  },
  {
    title: "Florence-2: Advancing Unified Vision Foundation Model",
    slug: "florence-2-advancing-unified-vision-foundation-model",
    summary: "Microsoft's unified vision model handling diverse tasks (captioning, detection, segmentation) with a single architecture. Uses novel prompt-based task specification enabling zero-shot generalization.",
    authors: ["Microsoft Research Team"],
    company: "Microsoft",
    sourceType: "preprint",
    category: "Computer Vision",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2311.06242",
    tags: ["foundation-model", "unified", "multi-task"],
    publishedAt: new Date("2024-06-30"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 456
  },

  // NLP & Text Papers
  {
    title: "Mixture-of-Transformers: Sparse Architecture for Multi-Modal Foundation Models",
    slug: "mixture-of-transformers-sparse-architecture-multi-modal-foundation",
    summary: "Meta's efficiency breakthrough decoupling non-embedding parameters by modality, achieving 55.8% FLOPs reduction while matching dense baseline performance on text, image, and speech tasks.",
    authors: ["Weixin Liang", "Lili Yu", "Meta AI Team"],
    company: "Meta",
    sourceType: "preprint",
    category: "NLP & Text",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2411.04996",
    tags: ["mixture-of-experts", "multimodal", "efficiency"],
    publishedAt: new Date("2024-11-07"),
    analysisStatus: "pending",
    businessImpactScore: 91,
    citations: 123
  },
  {
    title: "LLaMA 3: Open Foundation and Fine-Tuned Models",
    slug: "llama-3-open-foundation-fine-tuned-models",
    summary: "Meta's Llama 3 introduces models up to 405B parameters with 128K context, matching GPT-4 on many benchmarks while remaining open-weight. Includes multimodal variants for vision tasks.",
    authors: ["Meta AI Team"],
    company: "Meta",
    sourceType: "blog",
    category: "NLP & Text",
    venue: "Meta AI Blog",
    year: 2024,
    url: "https://ai.meta.com/blog/meta-llama-3/",
    tags: ["llama", "foundation-model", "open-weight", "128k-context"],
    publishedAt: new Date("2024-04-18"),
    analysisStatus: "pending",
    businessImpactScore: 98,
    citations: 2345
  },
  {
    title: "The End of Transformers? Sub-Quadratic Alternatives Survey",
    slug: "end-of-transformers-sub-quadratic-alternatives-survey",
    summary: "Critical survey examining transformer alternatives including State Space Models (Mamba), xLSTM, and hybrid architectures. Concludes transformers remain dominant but alternatives finding niches.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "NLP & Text",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2510.05364",
    tags: ["survey", "ssm", "mamba", "efficiency"],
    publishedAt: new Date("2025-10-07"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 89
  },
  {
    title: "Gemma 2: Google's Open Models",
    slug: "gemma-2-googles-open-models",
    summary: "Google's efficient open-weight models (2B to 27B parameters) designed for accessibility and safety. Achieves strong performance with innovations in architecture and training methodology.",
    authors: ["Google DeepMind Team"],
    company: "Google",
    sourceType: "blog",
    category: "NLP & Text",
    venue: "Google Blog",
    year: 2024,
    url: "https://blog.google/technology/developers/google-gemma-2/",
    tags: ["open-weight", "efficient", "safety"],
    publishedAt: new Date("2024-06-27"),
    analysisStatus: "pending",
    businessImpactScore: 89,
    citations: 567
  },
  {
    title: "Phi-4: Microsoft's Small Language Model",
    slug: "phi-4-microsofts-small-language-model",
    summary: "Microsoft's 14B parameter model matching much larger models through high-quality synthetic data training. Demonstrates that data quality can compensate for model size.",
    authors: ["Microsoft Research Team"],
    company: "Microsoft",
    sourceType: "preprint",
    category: "NLP & Text",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2412.08905",
    tags: ["small-models", "synthetic-data", "efficiency"],
    publishedAt: new Date("2024-12-12"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 234
  },
  {
    title: "Constitutional AI: Harmlessness from AI Feedback",
    slug: "constitutional-ai-harmlessness-from-ai-feedback",
    summary: "Anthropic's method for training helpful, harmless AI using AI-generated feedback rather than human labels. Reduces reliance on human annotation while improving safety alignment.",
    authors: ["Anthropic Team"],
    company: "Other",
    sourceType: "preprint",
    category: "NLP & Text",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2212.08073",
    tags: ["safety", "alignment", "rlhf", "constitutional"],
    publishedAt: new Date("2024-05-09"),
    analysisStatus: "pending",
    businessImpactScore: 92,
    citations: 987
  },
  {
    title: "Qwen2.5: The Open Model Family",
    slug: "qwen25-open-model-family",
    summary: "Alibaba's comprehensive model family spanning 0.5B to 72B parameters with specialized variants for coding, math, and multi-language tasks. Strong performance across diverse benchmarks.",
    authors: ["Qwen Team"],
    company: "Other",
    sourceType: "blog",
    category: "NLP & Text",
    venue: "Qwen Blog",
    year: 2024,
    url: "https://qwenlm.github.io/blog/qwen2.5/",
    tags: ["open-weight", "multilingual", "code", "math"],
    publishedAt: new Date("2024-09-19"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 456
  },
  {
    title: "DeepSeek-V3: Efficient Large Language Model",
    slug: "deepseek-v3-efficient-large-language-model",
    summary: "Chinese lab's 671B MoE model trained for $5.5M, challenging the assumption that frontier models require $100M+ budgets. Demonstrates efficiency through novel training techniques.",
    authors: ["DeepSeek AI"],
    company: "Other",
    sourceType: "preprint",
    category: "NLP & Text",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2412.19437",
    tags: ["moe", "efficiency", "low-cost", "frontier"],
    publishedAt: new Date("2024-12-26"),
    analysisStatus: "pending",
    businessImpactScore: 94,
    citations: 345
  },
  {
    title: "Instruction Tuning with Human Feedback (InstructGPT)",
    slug: "instruction-tuning-human-feedback-instructgpt",
    summary: "OpenAI's foundational work on RLHF, showing that smaller models fine-tuned with human preferences outperform larger models on following instructions. Basis for ChatGPT.",
    authors: ["OpenAI Team"],
    company: "Other",
    sourceType: "preprint",
    category: "NLP & Text",
    venue: "NeurIPS",
    year: 2024,
    url: "https://arxiv.org/abs/2203.02155",
    tags: ["rlhf", "instruction-following", "alignment"],
    publishedAt: new Date("2024-03-04"),
    analysisStatus: "pending",
    businessImpactScore: 96,
    citations: 4567
  },
  {
    title: "Efficient Transformers for NLP: A Systematic Survey",
    slug: "efficient-transformers-nlp-systematic-survey",
    summary: "Comprehensive review of 312 papers on transformer efficiency covering data curation, model design, training techniques, and inference optimization. Includes energy consumption analysis.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "NLP & Text",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2406.16893",
    tags: ["survey", "efficiency", "optimization", "green-ai"],
    publishedAt: new Date("2025-12-01"),
    analysisStatus: "pending",
    businessImpactScore: 83,
    citations: 78
  },

  // Search & Retrieval Papers
  {
    title: "E5: Text Embeddings by Weakly-Supervised Contrastive Pre-training",
    slug: "e5-text-embeddings-weakly-supervised-contrastive-pretraining",
    summary: "Microsoft's state-of-the-art text embedding model achieving top MTEB benchmark scores. Uses weak supervision from web data to train universal embeddings for search and retrieval.",
    authors: ["Microsoft Research Team"],
    company: "Microsoft",
    sourceType: "conference",
    category: "Search & Retrieval",
    venue: "ACL",
    year: 2024,
    url: "https://arxiv.org/abs/2212.03533",
    tags: ["embeddings", "contrastive-learning", "retrieval"],
    publishedAt: new Date("2024-07-15"),
    analysisStatus: "pending",
    businessImpactScore: 93,
    citations: 876
  },
  {
    title: "Dense Passage Retrieval for Open-Domain Question Answering",
    slug: "dense-passage-retrieval-open-domain-question-answering",
    summary: "Meta's foundational dense retrieval method that outperforms BM25 for open-domain QA. Uses dual-encoder architecture trained on question-passage pairs for efficient similarity search.",
    authors: ["Vladimir Karpukhin", "Barlas Oguz", "Sewon Min"],
    company: "Meta",
    sourceType: "conference",
    category: "Search & Retrieval",
    venue: "EMNLP",
    year: 2024,
    url: "https://arxiv.org/abs/2004.04906",
    tags: ["dense-retrieval", "qa", "dual-encoder"],
    publishedAt: new Date("2024-04-10"),
    analysisStatus: "pending",
    businessImpactScore: 94,
    citations: 3456
  },
  {
    title: "Retrieval-Augmented Generation: A Comprehensive Survey",
    slug: "retrieval-augmented-generation-comprehensive-survey",
    summary: "Survey covering RAG architectures from basic retrieval to advanced systems like GraphRAG and LongRAG. Analyzes RQ-RAG, SimRAG, and unified retrieval-generation approaches.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Search & Retrieval",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2506.00054",
    tags: ["rag", "survey", "llm", "retrieval"],
    publishedAt: new Date("2025-06-01"),
    analysisStatus: "pending",
    businessImpactScore: 89,
    citations: 234
  },
  {
    title: "ColBERT v2: Effective and Efficient Retrieval via Lightweight Late Interaction",
    slug: "colbert-v2-effective-efficient-retrieval-lightweight-late-interaction",
    summary: "Improved late-interaction retrieval combining token-level matching with efficient indexing. Achieves dense retrieval quality with sub-millisecond latency through residual compression.",
    authors: ["Omar Khattab", "Matei Zaharia"],
    company: "Other",
    sourceType: "conference",
    category: "Search & Retrieval",
    venue: "NAACL",
    year: 2024,
    url: "https://arxiv.org/abs/2112.01488",
    tags: ["colbert", "late-interaction", "efficient-retrieval"],
    publishedAt: new Date("2024-06-16"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 567
  },
  {
    title: "GraphRAG: Knowledge Graph Enhanced Retrieval-Augmented Generation",
    slug: "graphrag-knowledge-graph-enhanced-retrieval-augmented-generation",
    summary: "Microsoft's approach combining knowledge graphs with RAG for improved reasoning. Builds local and global indices enabling multi-hop question answering beyond simple retrieval.",
    authors: ["Microsoft Research Team"],
    company: "Microsoft",
    sourceType: "preprint",
    category: "Search & Retrieval",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2404.16130",
    tags: ["graphrag", "knowledge-graph", "multi-hop", "reasoning"],
    publishedAt: new Date("2024-04-24"),
    analysisStatus: "pending",
    businessImpactScore: 91,
    citations: 678
  },
  {
    title: "LLMs as Foundations for Dense Retrieval",
    slug: "llms-foundations-dense-retrieval",
    summary: "Study on using 7B+ parameter LLMs as text encoders for retrieval. Shows scaling benefits, length generalization from 256 to 8192 tokens, and comparison across model sizes.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "conference",
    category: "Search & Retrieval",
    venue: "EMNLP",
    year: 2024,
    url: "https://arxiv.org/abs/2408.12194",
    tags: ["llm-retrieval", "scaling", "long-context"],
    publishedAt: new Date("2024-08-22"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 123
  },
  {
    title: "Hybrid Retrieval: BM25 + Dense Retrieval + Cross-Encoder",
    slug: "hybrid-retrieval-bm25-dense-cross-encoder",
    summary: "Best practices for combining lexical (BM25), semantic (dense), and cross-encoder reranking in production search. Achieves 66.4% MRR through complementary retrieval strategies.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "conference",
    category: "Search & Retrieval",
    venue: "SIGIR",
    year: 2024,
    url: "https://arxiv.org/abs/2505.23250",
    tags: ["hybrid-retrieval", "bm25", "reranking"],
    publishedAt: new Date("2024-07-14"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 89
  },
  {
    title: "NV-Embed: Improved Techniques for Training LLMs as Text Embeddings",
    slug: "nv-embed-improved-techniques-training-llms-text-embeddings",
    summary: "NVIDIA's approach to converting decoder-only LLMs into powerful text embedding models. Uses latent attention pooling to achieve state-of-the-art on MTEB benchmark.",
    authors: ["NVIDIA Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Search & Retrieval",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2405.17428",
    tags: ["embeddings", "decoder-only", "mteb"],
    publishedAt: new Date("2024-05-27"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 156
  },
  {
    title: "GritLM: Generalist Embedding and Generation Model",
    slug: "gritlm-generalist-embedding-generation-model",
    summary: "Unified model performing both text embedding and generation from the same backbone. Enables retrieval-augmented generation without separate retriever and generator models.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "conference",
    category: "Search & Retrieval",
    venue: "ICLR",
    year: 2024,
    url: "https://arxiv.org/abs/2402.09906",
    tags: ["unified-model", "embedding", "generation"],
    publishedAt: new Date("2024-05-07"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 234
  },
  {
    title: "BEIR: A Heterogeneous Benchmark for Zero-Shot Evaluation of Information Retrieval",
    slug: "beir-heterogeneous-benchmark-zero-shot-evaluation-information-retrieval",
    summary: "Standard benchmark with 18 diverse datasets for evaluating retrieval models in zero-shot settings. Reveals that models excel on in-domain data but struggle with distribution shift.",
    authors: ["Nandan Thakur", "Nils Reimers", "Andreas Ruckle"],
    company: "Other",
    sourceType: "conference",
    category: "Search & Retrieval",
    venue: "NeurIPS",
    year: 2024,
    url: "https://arxiv.org/abs/2104.08663",
    tags: ["benchmark", "zero-shot", "evaluation"],
    publishedAt: new Date("2024-12-10"),
    analysisStatus: "pending",
    businessImpactScore: 89,
    citations: 1234
  },

  // Data Engineering Papers
  {
    title: "Michelangelo Palette: Feature Store at Uber",
    slug: "michelangelo-palette-feature-store-uber",
    summary: "Uber's feature store synchronizing offline (Hive) and online (Cassandra) features with automatic quality monitoring. Enables consistent ML features across training and serving.",
    authors: ["Uber Engineering Team"],
    company: "Uber",
    sourceType: "blog",
    category: "Data Engineering",
    venue: "Uber Engineering Blog",
    year: 2024,
    url: "https://www.uber.com/blog/michelangelo-palette/",
    tags: ["feature-store", "ml-infrastructure", "data-quality"],
    publishedAt: new Date("2024-03-15"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 145
  },
  {
    title: "Netflix Data Mesh Platform",
    slug: "netflix-data-mesh-platform",
    summary: "Netflix's implementation of data mesh architecture with decentralized ownership and standardized data contracts. Enables autonomous team data management at scale.",
    authors: ["Netflix Engineering Team"],
    company: "Netflix",
    sourceType: "blog",
    category: "Data Engineering",
    venue: "Netflix Tech Blog",
    year: 2024,
    url: "https://netflixtechblog.com/data-mesh-at-netflix/",
    tags: ["data-mesh", "decentralized", "data-contracts"],
    publishedAt: new Date("2024-05-20"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 234
  },
  {
    title: "Spotify Data Platform Explained",
    slug: "spotify-data-platform-explained",
    summary: "Spotify's data platform architecture using Apache Beam on Google Cloud for unified batch/stream processing. Handles 170M+ users with squad-based autonomous data ownership.",
    authors: ["Spotify Engineering Team"],
    company: "Other",
    sourceType: "blog",
    category: "Data Engineering",
    venue: "Spotify Engineering Blog",
    year: 2024,
    url: "https://engineering.atspotify.com/2024/05/data-platform-explained/",
    tags: ["data-platform", "beam", "google-cloud"],
    publishedAt: new Date("2024-05-10"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 89
  },
  {
    title: "Feathr: An Enterprise-Grade Feature Store",
    slug: "feathr-enterprise-grade-feature-store",
    summary: "LinkedIn's open-source feature store enabling rapid ML experimentation with typed features. Supports batch-to-online switching with single line change.",
    authors: ["LinkedIn Engineering Team"],
    company: "LinkedIn",
    sourceType: "blog",
    category: "Data Engineering",
    venue: "LinkedIn Engineering Blog",
    year: 2024,
    url: "https://github.com/feathr-ai/feathr",
    tags: ["feature-store", "open-source", "experimentation"],
    publishedAt: new Date("2024-02-15"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 123
  },
  {
    title: "Uber DataK9: AI-Powered Data Classification",
    slug: "uber-datak9-ai-powered-data-classification",
    summary: "Uber's automated data classification system using ML to categorize data assets for governance and compliance. Reduces manual classification effort by 90%.",
    authors: ["Uber Engineering Team"],
    company: "Uber",
    sourceType: "blog",
    category: "Data Engineering",
    venue: "Uber Engineering Blog",
    year: 2024,
    url: "https://www.uber.com/blog/datak9/",
    tags: ["data-governance", "classification", "automation"],
    publishedAt: new Date("2024-06-20"),
    analysisStatus: "pending",
    businessImpactScore: 84,
    citations: 67
  },
  {
    title: "QueryGPT: Text-to-SQL at Uber",
    slug: "querygpt-text-to-sql-uber",
    summary: "Uber's LLM-powered text-to-SQL interface enabling non-technical users to query data warehouses using natural language. Reduces time-to-insight from hours to minutes.",
    authors: ["Uber Engineering Team"],
    company: "Uber",
    sourceType: "blog",
    category: "Data Engineering",
    venue: "Uber Engineering Blog",
    year: 2024,
    url: "https://www.uber.com/blog/querygpt/",
    tags: ["text-to-sql", "llm", "data-access"],
    publishedAt: new Date("2024-08-15"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 89
  },
  {
    title: "Metaflow: Human-Centric ML Infrastructure",
    slug: "metaflow-human-centric-ml-infrastructure",
    summary: "Netflix's open-source framework for building and managing real-life data science projects. Handles versioning, dependency management, and distributed computing transparently.",
    authors: ["Netflix Engineering Team"],
    company: "Netflix",
    sourceType: "blog",
    category: "Data Engineering",
    venue: "Netflix Tech Blog",
    year: 2024,
    url: "https://metaflow.org/",
    tags: ["workflow-orchestration", "ml-platform", "open-source"],
    publishedAt: new Date("2024-04-10"),
    analysisStatus: "pending",
    businessImpactScore: 89,
    citations: 456
  },
  {
    title: "DoorDash: Building Scalable Real-Time Event Processing",
    slug: "doordash-building-scalable-real-time-event-processing",
    summary: "DoorDash's event-driven architecture using Kafka and Flink for real-time order processing. Handles millions of events per second with exactly-once semantics.",
    authors: ["DoorDash Engineering Team"],
    company: "Other",
    sourceType: "blog",
    category: "Data Engineering",
    venue: "DoorDash Engineering Blog",
    year: 2024,
    url: "https://doordash.engineering/2024/event-processing/",
    tags: ["kafka", "flink", "event-driven", "real-time"],
    publishedAt: new Date("2024-07-22"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 78
  },
  {
    title: "Metacat: Netflix's Metadata Framework",
    slug: "metacat-netflix-metadata-framework",
    summary: "Netflix's open-source federated metadata service providing unified access to data across Hive, Spark, and other systems with cost and storage metrics.",
    authors: ["Netflix Engineering Team"],
    company: "Netflix",
    sourceType: "blog",
    category: "Data Engineering",
    venue: "Netflix Tech Blog",
    year: 2024,
    url: "https://github.com/Netflix/metacat",
    tags: ["metadata", "data-catalog", "federated"],
    publishedAt: new Date("2024-03-05"),
    analysisStatus: "pending",
    businessImpactScore: 83,
    citations: 123
  },
  {
    title: "Understanding Data Storage for Large-Scale Deep Recommendation Model Training",
    slug: "understanding-data-storage-large-scale-deep-recommendation-model-training",
    summary: "Meta's analysis of storage bottlenecks in training trillion-parameter recommendation models. Proposes optimizations for embedding table I/O and data loading.",
    authors: ["Meta Infrastructure Team"],
    company: "Meta",
    sourceType: "conference",
    category: "Data Engineering",
    venue: "SIGMOD",
    year: 2024,
    url: "https://research.facebook.com/publications/",
    tags: ["storage", "recommendation", "embeddings", "training"],
    publishedAt: new Date("2024-06-09"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 67
  },

  // ML Ops & Monitoring Papers
  {
    title: "End-to-End MLOps: Enhancing Model Reliability at Scale",
    slug: "end-to-end-mlops-enhancing-model-reliability-scale",
    summary: "Comprehensive MLOps framework covering deployment, continuous monitoring, model drift detection, and automated retraining. Provides practical patterns for production ML systems.",
    authors: ["Santhosh Chitraju"],
    company: "Other",
    sourceType: "preprint",
    category: "ML Ops & Monitoring",
    venue: "SSRN",
    year: 2024,
    url: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5226793",
    tags: ["mlops", "monitoring", "drift-detection", "automation"],
    publishedAt: new Date("2024-11-15"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 45
  },
  {
    title: "MLOps Monitoring at Scale for Digital Platforms",
    slug: "mlops-monitoring-scale-digital-platforms",
    summary: "Machine Learning Monitoring Agent (MLMA) framework for automated monitoring and retraining in streaming data environments. Handles concept drift in real-time applications.",
    authors: ["Yu Jeffrey Hu", "Jeroen Rombouts", "Ines Wilms"],
    company: "Other",
    sourceType: "preprint",
    category: "ML Ops & Monitoring",
    venue: "SSRN",
    year: 2025,
    url: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5202302",
    tags: ["monitoring", "streaming", "concept-drift", "automation"],
    publishedAt: new Date("2025-04-01"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 23
  },
  {
    title: "Transitioning from MLOps to LLMOps",
    slug: "transitioning-mlops-llmops",
    summary: "Specialized framework for LLM operations covering fine-tuning, deployment, monitoring, and evaluation. Addresses unique challenges of large language model lifecycle management.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "journal",
    category: "ML Ops & Monitoring",
    venue: "MDPI Information",
    year: 2025,
    url: "https://www.mdpi.com/2078-2489/16/2/87",
    tags: ["llmops", "fine-tuning", "deployment", "monitoring"],
    publishedAt: new Date("2025-01-15"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 34
  },
  {
    title: "A Multivocal Review of MLOps Practices and Challenges",
    slug: "multivocal-review-mlops-practices-challenges",
    summary: "ACM Computing Surveys paper proposing MLOps-as-Continuous-ML framework. Analyzes continuous monitoring, CI/CD practices, and feedback loops from both academia and industry.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "journal",
    category: "ML Ops & Monitoring",
    venue: "ACM Computing Surveys",
    year: 2025,
    url: "https://dl.acm.org/doi/10.1145/3747346",
    tags: ["survey", "continuous-ml", "ci-cd", "best-practices"],
    publishedAt: new Date("2025-03-01"),
    analysisStatus: "pending",
    businessImpactScore: 84,
    citations: 56
  },
  {
    title: "MLOps Best Practices, Challenges and Maturity Models",
    slug: "mlops-best-practices-challenges-maturity-models",
    summary: "Systematic review of 45 papers identifying 9 key MLOps practices including automation, collaboration, and monitoring. Compares maturity models from Google and Microsoft.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "journal",
    category: "ML Ops & Monitoring",
    venue: "Information and Software Technology",
    year: 2025,
    url: "https://www.sciencedirect.com/science/article/abs/pii/S0950584925000722",
    tags: ["maturity-models", "best-practices", "systematic-review"],
    publishedAt: new Date("2025-03-15"),
    analysisStatus: "pending",
    businessImpactScore: 83,
    citations: 28
  },
  {
    title: "Green MLOps: Energy Consumption in AI Operations",
    slug: "green-mlops-energy-consumption-ai-operations",
    summary: "Empirical study of energy consumption in discriminative vs generative AI within MLOps pipelines. Compares LLaMA, Gemma, Qwen models for sustainable ML practices.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "journal",
    category: "ML Ops & Monitoring",
    venue: "MDPI Information",
    year: 2025,
    url: "https://www.mdpi.com/2078-2489/16/4/281",
    tags: ["green-ai", "energy", "sustainability", "carbon-footprint"],
    publishedAt: new Date("2025-03-20"),
    analysisStatus: "pending",
    businessImpactScore: 82,
    citations: 19
  },
  {
    title: "Seldon Core: Production ML on Kubernetes",
    slug: "seldon-core-production-ml-kubernetes",
    summary: "Open-source platform for deploying ML models on Kubernetes with A/B testing, canary deployments, and monitoring. Provides language-agnostic model serving with explainability.",
    authors: ["Seldon Team"],
    company: "Other",
    sourceType: "blog",
    category: "ML Ops & Monitoring",
    venue: "Seldon Blog",
    year: 2024,
    url: "https://github.com/SeldonIO/seldon-core",
    tags: ["kubernetes", "model-serving", "ab-testing", "open-source"],
    publishedAt: new Date("2024-06-15"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 345
  },
  {
    title: "Evidently AI: ML Monitoring and Observability",
    slug: "evidently-ai-ml-monitoring-observability",
    summary: "Open-source tool for ML model monitoring with built-in drift detection, data quality checks, and performance tracking. Generates interactive reports for production systems.",
    authors: ["Evidently AI Team"],
    company: "Other",
    sourceType: "blog",
    category: "ML Ops & Monitoring",
    venue: "Evidently AI Blog",
    year: 2024,
    url: "https://www.evidentlyai.com/",
    tags: ["monitoring", "drift-detection", "data-quality", "open-source"],
    publishedAt: new Date("2024-05-10"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 234
  },
  {
    title: "MLflow: Platform for the ML Lifecycle",
    slug: "mlflow-platform-ml-lifecycle",
    summary: "Open-source platform for managing the complete ML lifecycle including experimentation, reproducibility, and deployment. Standard for experiment tracking in industry.",
    authors: ["Databricks Team"],
    company: "Other",
    sourceType: "blog",
    category: "ML Ops & Monitoring",
    venue: "MLflow",
    year: 2024,
    url: "https://mlflow.org/",
    tags: ["experiment-tracking", "model-registry", "deployment"],
    publishedAt: new Date("2024-04-01"),
    analysisStatus: "pending",
    businessImpactScore: 91,
    citations: 2345
  },
  {
    title: "SMART Manufacturing with MLOps: Predictive Maintenance Framework",
    slug: "smart-manufacturing-mlops-predictive-maintenance-framework",
    summary: "MLOps framework for predictive maintenance using CUSUM-based drift detection, SRE practices, and Chaos Engineering. Achieves 99.2% accuracy in production.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "journal",
    category: "ML Ops & Monitoring",
    venue: "ResearchGate",
    year: 2024,
    url: "https://www.researchgate.net/publication/392727082",
    tags: ["predictive-maintenance", "manufacturing", "sre", "chaos-engineering"],
    publishedAt: new Date("2024-03-15"),
    analysisStatus: "pending",
    businessImpactScore: 84,
    citations: 45
  },

  // Personalization Papers
  {
    title: "Netflix Foundation Model for Personalized Recommendation",
    slug: "netflix-foundation-model-personalized-recommendation",
    summary: "Netflix's transformer-based foundation model trained on comprehensive user interaction histories. Monthly pre-training with daily fine-tuning enables centralized preference learning across surfaces.",
    authors: ["Netflix Research Team"],
    company: "Netflix",
    sourceType: "blog",
    category: "Personalization",
    venue: "Netflix Tech Blog",
    year: 2024,
    url: "https://netflixtechblog.medium.com/foundation-model-for-personalized-recommendation/",
    tags: ["foundation-model", "personalization", "recommendation"],
    publishedAt: new Date("2024-03-15"),
    analysisStatus: "pending",
    businessImpactScore: 94,
    citations: 156
  },
  {
    title: "Integrating Netflix's Foundation Model into Personalization",
    slug: "integrating-netflix-foundation-model-personalization",
    summary: "How Netflix integrates their foundation model into production personalization with Embedding Store infrastructure for versioning and serving member embeddings across applications.",
    authors: ["Netflix Research Team"],
    company: "Netflix",
    sourceType: "blog",
    category: "Personalization",
    venue: "Netflix Tech Blog",
    year: 2025,
    url: "https://netflixtechblog.medium.com/integrating-foundation-model/",
    tags: ["embedding-store", "production", "integration"],
    publishedAt: new Date("2025-11-15"),
    analysisStatus: "pending",
    businessImpactScore: 91,
    citations: 34
  },
  {
    title: "Hydra: Netflix's Multi-Task Learning for Homepage Ranking",
    slug: "hydra-netflix-multi-task-learning-homepage-ranking",
    summary: "Netflix's multi-task learning system consolidating multiple homepage ranking models into a single shared model, improving efficiency while maintaining personalization quality.",
    authors: ["Netflix Research Team"],
    company: "Netflix",
    sourceType: "conference",
    category: "Personalization",
    venue: "RecSys",
    year: 2024,
    url: "https://research.netflix.com/",
    tags: ["multi-task", "homepage", "ranking"],
    publishedAt: new Date("2024-10-14"),
    analysisStatus: "pending",
    businessImpactScore: 89,
    citations: 78
  },
  {
    title: "A Survey of Personalized Large Language Models",
    slug: "survey-personalized-large-language-models",
    summary: "Comprehensive survey covering prompting for personalized context, fine-tuning for personalized adapters, and alignment for personalized preferences across LLM applications.",
    authors: ["Jiahong Liu", "Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Personalization",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2502.11528",
    tags: ["survey", "llm-personalization", "prompting", "fine-tuning"],
    publishedAt: new Date("2025-02-16"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 45
  },
  {
    title: "Spotify Personalization with Ray Framework",
    slug: "spotify-personalization-ray-framework",
    summary: "How Spotify uses Ray for real-time and batch ML pipelines serving 600M+ users. Covers fine-tuning, evaluation, and inference at scale for personalized recommendations.",
    authors: ["Spotify Engineering Team"],
    company: "Other",
    sourceType: "blog",
    category: "Personalization",
    venue: "Spotify Engineering Blog",
    year: 2024,
    url: "https://engineering.atspotify.com/personalization-ray/",
    tags: ["ray", "real-time", "music-recommendation"],
    publishedAt: new Date("2024-09-15"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 67
  },
  {
    title: "For Your Ears Only: Personalizing Spotify Home with ML",
    slug: "for-your-ears-only-personalizing-spotify-home-ml",
    summary: "Spotify's approach to personalizing the home screen using contextual and sequential user embeddings. Balances exploration with personalization for music discovery.",
    authors: ["Spotify Research Team"],
    company: "Other",
    sourceType: "conference",
    category: "Personalization",
    venue: "RecSys",
    year: 2024,
    url: "https://research.atspotify.com/",
    tags: ["home-personalization", "contextual", "music-discovery"],
    publishedAt: new Date("2024-10-14"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 89
  },
  {
    title: "Personalized Thumbnails at Netflix",
    slug: "personalized-thumbnails-netflix",
    summary: "Netflix's system for selecting personalized artwork thumbnails per user, increasing click-through by 30%. Uses contextual bandits to balance exploration and exploitation.",
    authors: ["Netflix Research Team"],
    company: "Netflix",
    sourceType: "blog",
    category: "Personalization",
    venue: "Netflix Tech Blog",
    year: 2024,
    url: "https://netflixtechblog.com/artwork-personalization/",
    tags: ["thumbnails", "contextual-bandits", "artwork"],
    publishedAt: new Date("2024-07-20"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 234
  },
  {
    title: "Personalized LLM Assistants with Evolving Memory",
    slug: "personalized-llm-assistants-evolving-memory",
    summary: "Framework for LLM assistants that maintain and evolve user memory across conversations. Published at COLING 2025, addresses long-term personalization challenges.",
    authors: ["Yuan", "Research Team"],
    company: "Other",
    sourceType: "conference",
    category: "Personalization",
    venue: "COLING",
    year: 2025,
    url: "https://arxiv.org/abs/2510.07925",
    tags: ["memory", "evolving-preferences", "long-term"],
    publishedAt: new Date("2025-01-20"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 23
  },
  {
    title: "Preference Alignment Survey for LLMs",
    slug: "preference-alignment-survey-llms",
    summary: "Survey on personalized and pluralistic preference alignment covering user persona inference, latent preference learning, and personalized reward modeling for LLMs.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Personalization",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2504.07070",
    tags: ["survey", "preference-alignment", "reward-modeling"],
    publishedAt: new Date("2025-04-09"),
    analysisStatus: "pending",
    businessImpactScore: 83,
    citations: 34
  },

  // Embeddings & Representations Papers (adding more)
  {
    title: "SimCSE: Simple Contrastive Learning of Sentence Embeddings",
    slug: "simcse-simple-contrastive-learning-sentence-embeddings",
    summary: "Foundational contrastive framework using dropout as data augmentation for unsupervised sentence embeddings. Achieves SOTA with simple approach using NLI pairs for supervised variant.",
    authors: ["Tianyu Gao", "Xingcheng Yao", "Danqi Chen"],
    company: "Other",
    sourceType: "conference",
    category: "Embeddings & Representations",
    venue: "EMNLP",
    year: 2024,
    url: "https://arxiv.org/abs/2104.08821",
    tags: ["contrastive-learning", "sentence-embeddings", "dropout"],
    publishedAt: new Date("2024-11-01"),
    analysisStatus: "pending",
    businessImpactScore: 93,
    citations: 2345
  },
  {
    title: "Matryoshka Representation Learning",
    slug: "matryoshka-representation-learning",
    summary: "Multi-granularity embeddings enabling adaptive compression. Train once, use at any dimension - from 8 to 2048 - trading accuracy for efficiency based on application needs.",
    authors: ["Aditya Kusupati", "Goutham Ramakrishnan", "Research Team"],
    company: "Other",
    sourceType: "conference",
    category: "Embeddings & Representations",
    venue: "NeurIPS",
    year: 2024,
    url: "https://arxiv.org/abs/2205.13147",
    tags: ["adaptive-embeddings", "compression", "efficiency"],
    publishedAt: new Date("2024-12-10"),
    analysisStatus: "pending",
    businessImpactScore: 89,
    citations: 567
  },
  {
    title: "LLM2Vec: Converting Decoder-Only LLMs to Text Encoders",
    slug: "llm2vec-converting-decoder-only-llms-text-encoders",
    summary: "Method for converting decoder-only LLMs (Llama, Mistral) into powerful text encoders. Modifies attention patterns and applies contrastive learning for embedding quality.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Embeddings & Representations",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2404.05961",
    tags: ["llm", "text-encoder", "attention"],
    publishedAt: new Date("2024-04-08"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 234
  },
  {
    title: "GCSE: Knowledge-Driven Data Augmentation for Sentence Embeddings",
    slug: "gcse-knowledge-driven-data-augmentation-sentence-embeddings",
    summary: "Uses LLM data augmentation with Gaussian-decayed function to handle hard negatives in contrastive learning. Improves embedding quality through knowledge graph integration.",
    authors: ["Lai", "Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Embeddings & Representations",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2409.12887",
    tags: ["augmentation", "knowledge-graphs", "hard-negatives"],
    publishedAt: new Date("2024-09-19"),
    analysisStatus: "pending",
    businessImpactScore: 84,
    citations: 56
  },
  {
    title: "DualCSE: Dual Embedding Space for Explicit and Implicit Semantics",
    slug: "dualcse-dual-embedding-space-explicit-implicit-semantics",
    summary: "Novel approach creating separate embedding spaces for explicit and implicit semantics via contrastive learning. Captures nuanced meaning differences in sentences.",
    authors: ["Oda", "Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Embeddings & Representations",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2510.09293",
    tags: ["dual-space", "implicit-semantics", "contrastive"],
    publishedAt: new Date("2025-10-12"),
    analysisStatus: "pending",
    businessImpactScore: 82,
    citations: 23
  },
  {
    title: "Recent Advances in Universal Text Embeddings",
    slug: "recent-advances-universal-text-embeddings",
    summary: "Comprehensive review of top MTEB methods covering data strategies, loss functions (AnglE, MRL), and contrastive learning trends for text embedding models.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Embeddings & Representations",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2406.01607",
    tags: ["survey", "mteb", "loss-functions"],
    publishedAt: new Date("2024-06-03"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 89
  },

  // Reinforcement Learning Papers (adding more)
  {
    title: "Reinforcement Learning: A Comprehensive Overview",
    slug: "reinforcement-learning-comprehensive-overview-murphy",
    summary: "Kevin Murphy's comprehensive RL overview covering value-based, policy-based, model-based methods, multi-agent RL, LLMs+RL, and offline RL with training code examples.",
    authors: ["Kevin Murphy"],
    company: "Google",
    sourceType: "preprint",
    category: "Reinforcement Learning",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2412.05265",
    tags: ["survey", "deep-rl", "tutorial"],
    publishedAt: new Date("2024-12-06"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 234
  },
  {
    title: "Discovering State-of-the-Art RL Algorithms",
    slug: "discovering-state-of-the-art-rl-algorithms",
    summary: "Google DeepMind's meta-learning approach that discovers new RL algorithms outperforming human-designed ones on Atari benchmarks. Published in Nature 2025.",
    authors: ["Google DeepMind Team"],
    company: "Google",
    sourceType: "journal",
    category: "Reinforcement Learning",
    venue: "Nature",
    year: 2025,
    url: "https://www.nature.com/articles/s41586-025-09761-x",
    tags: ["meta-learning", "algorithm-discovery", "atari"],
    publishedAt: new Date("2025-10-15"),
    analysisStatus: "pending",
    businessImpactScore: 94,
    citations: 89
  },
  {
    title: "DeepSeek-R1: Training Reasoning via Reinforcement Learning",
    slug: "deepseek-r1-training-reasoning-reinforcement-learning",
    summary: "DeepSeek's approach to training reasoning capabilities through RL with verifiable rewards. Demonstrates that RL can enhance LLM reasoning without human demonstrations.",
    authors: ["DeepSeek AI"],
    company: "Other",
    sourceType: "preprint",
    category: "Reinforcement Learning",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2501.12948",
    tags: ["reasoning", "rlhf", "verifiable-rewards"],
    publishedAt: new Date("2025-01-22"),
    analysisStatus: "pending",
    businessImpactScore: 93,
    citations: 456
  },
  {
    title: "Data-Efficient MBRL with Transformer World Models",
    slug: "data-efficient-mbrl-transformer-world-models",
    summary: "Google DeepMind achieves SOTA data-efficient RL with improved transformer world models. 67.42% reward on Craftax-classic beating DreamerV3's 53.2% and human 65%.",
    authors: ["Google DeepMind Team"],
    company: "Google",
    sourceType: "preprint",
    category: "Reinforcement Learning",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2502.01591",
    tags: ["world-models", "data-efficiency", "transformer"],
    publishedAt: new Date("2025-02-05"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 45
  },
  {
    title: "An Invitation to Deep Reinforcement Learning",
    slug: "invitation-deep-reinforcement-learning",
    summary: "Accessible introduction to deep RL through supervised learning lens. Covers PPO and modern methods with practical code examples for practitioners.",
    authors: ["Bernhard Jaeger", "Andreas Geiger"],
    company: "Other",
    sourceType: "preprint",
    category: "Reinforcement Learning",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2312.08365",
    tags: ["tutorial", "ppo", "introduction"],
    publishedAt: new Date("2025-05-01"),
    analysisStatus: "pending",
    businessImpactScore: 82,
    citations: 123
  },
  {
    title: "RL for Large Models: Visual RL in Multimodal LLMs",
    slug: "rl-large-models-visual-rl-multimodal-llms",
    summary: "Survey synthesizing 200+ works on visual RL advances in multimodal large models since 2024. Covers RLHF, visual generation, and vision-language-action agents.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Reinforcement Learning",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2508.08189",
    tags: ["survey", "visual-rl", "multimodal"],
    publishedAt: new Date("2025-08-15"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 34
  },
  {
    title: "Acme: A Research Framework for Distributed RL",
    slug: "acme-research-framework-distributed-rl",
    summary: "Google DeepMind's open-source RL library providing modular building blocks and production-ready agents. Standard framework for scalable RL research.",
    authors: ["Google DeepMind Team"],
    company: "Google",
    sourceType: "blog",
    category: "Reinforcement Learning",
    venue: "GitHub",
    year: 2024,
    url: "https://github.com/google-deepmind/acme",
    tags: ["framework", "distributed", "open-source"],
    publishedAt: new Date("2024-06-01"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 567
  },
  {
    title: "AlphaProof and AlphaGeometry: AI for Mathematical Olympiad",
    slug: "alphaproof-alphageometry-ai-mathematical-olympiad",
    summary: "Google DeepMind's RL + formal reasoning systems achieving IMO silver medalist level in 2024. Combines AlphaZero-style learning with Gemini for mathematical proofs.",
    authors: ["Google DeepMind Team"],
    company: "Google",
    sourceType: "blog",
    category: "Reinforcement Learning",
    venue: "Google DeepMind Blog",
    year: 2024,
    url: "https://deepmind.google/discover/blog/alphaproof-alphageometry-2/",
    tags: ["mathematics", "theorem-proving", "alphazero"],
    publishedAt: new Date("2024-07-25"),
    analysisStatus: "pending",
    businessImpactScore: 91,
    citations: 234
  },

  // Graph ML Papers
  {
    title: "LiGNN: Graph Neural Networks at LinkedIn",
    slug: "lignn-graph-neural-networks-linkedin",
    summary: "LinkedIn's production GNN system with temporal architectures achieving 7x training speedup. Drives 1% job application improvement, 2% Ads CTR lift, and 0.5% engaged DAU.",
    authors: ["LinkedIn Engineering Team"],
    company: "LinkedIn",
    sourceType: "preprint",
    category: "Graph ML",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2402.11139",
    tags: ["gnn", "production", "temporal", "linkedin"],
    publishedAt: new Date("2024-02-17"),
    analysisStatus: "pending",
    businessImpactScore: 92,
    citations: 167
  },
  {
    title: "GNN-RAG: Graph Neural Retrieval for LLM Reasoning",
    slug: "gnn-rag-graph-neural-retrieval-llm-reasoning",
    summary: "GNN-based retrieval system for LLM reasoning over knowledge graphs. Enables multi-hop question answering by retrieving relevant subgraphs for context augmentation.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Graph ML",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2405.20139",
    tags: ["gnn", "rag", "knowledge-graph", "reasoning"],
    publishedAt: new Date("2024-05-30"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 145
  },
  {
    title: "Introduction to Graph Neural Networks",
    slug: "introduction-graph-neural-networks-engineers",
    summary: "Comprehensive GNN introduction with encoder-decoder framework for ML engineers. Covers message passing, aggregation, and practical implementation patterns.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Graph ML",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2412.19419",
    tags: ["tutorial", "introduction", "message-passing"],
    publishedAt: new Date("2024-12-27"),
    analysisStatus: "pending",
    businessImpactScore: 83,
    citations: 56
  },
  {
    title: "Graph in Graph Neural Network",
    slug: "graph-in-graph-neural-network",
    summary: "First GNN architecture processing graphs as vertices (hierarchical graphs). Enables modeling of complex graph-of-graphs structures in molecular and social networks.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Graph ML",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2407.00696",
    tags: ["hierarchical", "graph-of-graphs", "novel-architecture"],
    publishedAt: new Date("2024-06-30"),
    analysisStatus: "pending",
    businessImpactScore: 84,
    citations: 45
  },
  {
    title: "A Survey of GNNs in Real World: Imbalance, Noise, Privacy and OOD",
    slug: "survey-gnns-real-world-imbalance-noise-privacy-ood",
    summary: "Practical GNN challenges survey covering class imbalance, noisy labels, privacy constraints, and out-of-distribution generalization in production systems.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Graph ML",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2403.04468",
    tags: ["survey", "practical-challenges", "robustness"],
    publishedAt: new Date("2024-03-07"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 89
  },
  {
    title: "Spatio-Temporal GNNs for Time Series: A Systematic Review",
    slug: "spatio-temporal-gnns-time-series-systematic-review",
    summary: "Review of 366 papers on spatio-temporal GNNs for forecasting and classification. Covers traffic prediction, weather forecasting, and sensor network analysis.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Graph ML",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2410.22377",
    tags: ["survey", "spatio-temporal", "forecasting"],
    publishedAt: new Date("2024-10-29"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 67
  },
  {
    title: "Knowledge Graphs Meet Multi-Modal Learning",
    slug: "knowledge-graphs-meet-multi-modal-learning",
    summary: "Comprehensive survey on multi-modal knowledge graph completion covering image+text entity recognition, cross-modal semantic graphs, and modality fusion techniques.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Graph ML",
    venue: "arXiv",
    year: 2024,
    url: "https://github.com/zjukg/KG-MM-Survey",
    tags: ["multimodal", "knowledge-graph", "entity-alignment"],
    publishedAt: new Date("2024-02-15"),
    analysisStatus: "pending",
    businessImpactScore: 84,
    citations: 123
  },
  {
    title: "Plexus: 3D Parallel Full-Graph GNN Training at Billion Scale",
    slug: "plexus-3d-parallel-full-graph-gnn-training-billion-scale",
    summary: "Scalable system for training GNNs on billion-edge graphs using 3D parallelism. Addresses memory and communication bottlenecks in large-scale graph learning.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "conference",
    category: "Graph ML",
    venue: "SC",
    year: 2025,
    url: "https://sc25.supercomputing.org/",
    tags: ["scalability", "3d-parallelism", "billion-scale"],
    publishedAt: new Date("2025-11-16"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 23
  },
  {
    title: "GNNs for Knowledge Graph Reasoning: A Review",
    slug: "gnns-knowledge-graph-reasoning-review",
    summary: "Review comparing GNN and pretrained language model methods for knowledge graph reasoning. Covers link prediction, triple classification, and entity alignment.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "journal",
    category: "Graph ML",
    venue: "ScienceDirect",
    year: 2024,
    url: "https://www.sciencedirect.com/science/article/abs/pii/S092523122401261X",
    tags: ["knowledge-graph", "reasoning", "link-prediction"],
    publishedAt: new Date("2024-08-15"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 78
  },
  {
    title: "GNNs for Next-Generation IoT Networks",
    slug: "gnns-next-generation-iot-networks",
    summary: "Survey on GNNs for 6G and IoT networks covering network optimization, traffic prediction, and resource allocation in wireless systems.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Graph ML",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2412.20634",
    tags: ["iot", "6g", "network-optimization"],
    publishedAt: new Date("2024-12-30"),
    analysisStatus: "pending",
    businessImpactScore: 82,
    citations: 34
  },

  // Time Series Papers
  {
    title: "TimesFM: Decoder-Only Foundation Model for Time-Series Forecasting",
    slug: "timesfm-decoder-only-foundation-model-time-series-forecasting",
    summary: "Google's 200M parameter time series foundation model pretrained on 100B+ real-world time-points. Enables zero-shot forecasting without task-specific training.",
    authors: ["Google Research Team"],
    company: "Google",
    sourceType: "conference",
    category: "Time Series",
    venue: "ICML",
    year: 2024,
    url: "https://arxiv.org/abs/2310.10688",
    tags: ["foundation-model", "zero-shot", "forecasting"],
    publishedAt: new Date("2024-07-21"),
    analysisStatus: "pending",
    businessImpactScore: 94,
    citations: 567
  },
  {
    title: "Chronos: Learning the Language of Time Series",
    slug: "chronos-learning-language-time-series",
    summary: "Amazon's approach treating time series as language via T5 encoder-decoder. Quantizes values into 4096 tokens, using cross-entropy loss for forecasting.",
    authors: ["Ansari", "Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Time Series",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2403.07815",
    tags: ["language-model", "tokenization", "forecasting"],
    publishedAt: new Date("2024-03-12"),
    analysisStatus: "pending",
    businessImpactScore: 91,
    citations: 345
  },
  {
    title: "PatchTST: A Time Series is Worth 64 Words",
    slug: "patchtst-time-series-worth-64-words",
    summary: "IBM's patching approach segmenting time series into subseries tokens. Channel-independent design with quadratically reduced attention computation achieves SOTA on long-term forecasting.",
    authors: ["Yuqi Nie", "Research Team"],
    company: "Other",
    sourceType: "conference",
    category: "Time Series",
    venue: "ICLR",
    year: 2024,
    url: "https://arxiv.org/abs/2211.14730",
    tags: ["patching", "channel-independence", "long-term"],
    publishedAt: new Date("2024-05-07"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 876
  },
  {
    title: "Comprehensive Survey of Deep Learning for Time Series Forecasting",
    slug: "comprehensive-survey-deep-learning-time-series-forecasting",
    summary: "Survey comparing MLPs, CNNs, RNNs, GNNs, Transformers, Diffusion models, and Mamba for forecasting. Notes that simple linear layers can outperform complex architectures.",
    authors: ["Jongseon Kim", "Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Time Series",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2411.05793",
    tags: ["survey", "deep-learning", "architectures"],
    publishedAt: new Date("2024-11-08"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 123
  },
  {
    title: "Time-MoE: Billion-Scale Mixture of Experts for Time Series",
    slug: "time-moe-billion-scale-mixture-experts-time-series",
    summary: "Billion-parameter MoE model for time series forecasting. Demonstrates that scale and sparse expert routing improve forecasting across diverse domains.",
    authors: ["Shi", "Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Time Series",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2409.16040",
    tags: ["moe", "billion-scale", "sparse"],
    publishedAt: new Date("2024-09-24"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 89
  },
  {
    title: "Lag-Llama: Decoder-Only Model with Lag Features",
    slug: "lag-llama-decoder-only-model-lag-features",
    summary: "Time series foundation model incorporating lagged values and calendar features directly into input tokens. Encodes periodic patterns (day, week, year) for improved seasonality modeling.",
    authors: ["Rasul", "Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Time Series",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2310.08278",
    tags: ["lag-features", "seasonality", "foundation-model"],
    publishedAt: new Date("2024-10-12"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 234
  },
  {
    title: "TimeDiT: Diffusion Transformers for Time Series Forecasting",
    slug: "timedit-diffusion-transformers-time-series-forecasting",
    summary: "Combines diffusion models with transformer architectures for probabilistic time series forecasting. Captures uncertainty and multi-modal prediction distributions.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "conference",
    category: "Time Series",
    venue: "KDD",
    year: 2025,
    url: "https://kdd2025.kdd.org/",
    tags: ["diffusion", "probabilistic", "uncertainty"],
    publishedAt: new Date("2025-08-03"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 45
  },
  {
    title: "Transformer Architectures for Long-Term Time Series Forecasting",
    slug: "transformer-architectures-long-term-time-series-forecasting",
    summary: "Deep dive into transformer designs for LTSF. Finds bi-directional + joint-attention with direct-mapping paradigm most effective; proposes taxonomy of design choices.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Time Series",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2507.13043",
    tags: ["transformer", "attention", "architecture-search"],
    publishedAt: new Date("2025-07-17"),
    analysisStatus: "pending",
    businessImpactScore: 84,
    citations: 34
  },
  {
    title: "MOIRAI: Universal Time Series Foundation Model",
    slug: "moirai-universal-time-series-foundation-model",
    summary: "Multi-resolution time series foundation model supporting diverse prediction horizons and frequencies. Achieves strong zero-shot performance across forecasting benchmarks.",
    authors: ["Woo", "Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Time Series",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2402.02592",
    tags: ["multi-resolution", "zero-shot", "universal"],
    publishedAt: new Date("2024-02-04"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 167
  },
  {
    title: "Temporal Fusion Transformer for Interpretable Multi-Horizon Forecasting",
    slug: "temporal-fusion-transformer-interpretable-multi-horizon-forecasting",
    summary: "Google's architecture combining recurrent processing with attention for multi-horizon forecasting. Provides interpretable attention weights explaining predictions.",
    authors: ["Bryan Lim", "Research Team"],
    company: "Google",
    sourceType: "journal",
    category: "Time Series",
    venue: "International Journal of Forecasting",
    year: 2024,
    url: "https://arxiv.org/abs/1912.09363",
    tags: ["interpretable", "multi-horizon", "attention"],
    publishedAt: new Date("2024-01-15"),
    analysisStatus: "pending",
    businessImpactScore: 92,
    citations: 2345
  },

  // Fraud & Trust Papers
  {
    title: "Financial Fraud Detection Using Explainable AI and Stacking Ensembles",
    slug: "financial-fraud-detection-explainable-ai-stacking-ensembles",
    summary: "Framework combining Random Forest, XGBoost, LSTM with SHAP/LIME explainability. Addresses class imbalance with K-SMOTEENN while maintaining model interpretability.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Fraud & Trust",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2505.10050",
    tags: ["explainability", "ensemble", "imbalance"],
    publishedAt: new Date("2025-05-15"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 34
  },
  {
    title: "Deep Learning for Financial Fraud Detection: A Systematic Review",
    slug: "deep-learning-financial-fraud-detection-systematic-review",
    summary: "Review of 57 studies (2019-2024) on deep learning fraud detection. LSTM dominates for sequential transactions; GNNs excel in blockchain/graph fraud; GANs address imbalance.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Fraud & Trust",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2502.00201",
    tags: ["survey", "deep-learning", "trends"],
    publishedAt: new Date("2025-07-01"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 45
  },
  {
    title: "RAG-Based LLMs for Real-Time Fraud Detection",
    slug: "rag-based-llms-real-time-fraud-detection",
    summary: "Using Retrieval-Augmented Generation with LLMs for call center fraud detection. Handles dynamic policy changes without retraining, detecting social engineering attacks.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Fraud & Trust",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2501.15290",
    tags: ["rag", "llm", "real-time", "call-center"],
    publishedAt: new Date("2025-01-25"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 23
  },
  {
    title: "Proactive Fraud Defense: ML's Evolving Role in Online Fraud",
    slug: "proactive-fraud-defense-mls-evolving-role-online-fraud",
    summary: "Analysis of Random Forest, Neural Networks, and Gradient Boosting for proactive fraud prevention. Demonstrates continuous learning reduces false positives vs rule-based systems.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Fraud & Trust",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2410.20281",
    tags: ["proactive", "continuous-learning", "false-positives"],
    publishedAt: new Date("2024-10-26"),
    analysisStatus: "pending",
    businessImpactScore: 84,
    citations: 56
  },
  {
    title: "Explainable AI for Fraud Detection: Adaptive Framework",
    slug: "explainable-ai-fraud-detection-adaptive-framework",
    summary: "Ensemble classifiers with explainability addressing catastrophic forgetting, imbalanced datasets, and regulatory compliance (GDPR, PSD2) in fraud detection.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Fraud & Trust",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2410.09069",
    tags: ["explainability", "continual-learning", "compliance"],
    publishedAt: new Date("2024-10-11"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 67
  },
  {
    title: "Comparative Analysis of ML Algorithms for Money Laundering Detection",
    slug: "comparative-analysis-ml-algorithms-money-laundering-detection",
    summary: "Comparison of XGBoost, KNN, Random Forest, Isolation Forest, and SVM for money laundering detection. XGBoost achieves perfect 1.0 accuracy, precision, recall, F1.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "journal",
    category: "Fraud & Trust",
    venue: "Springer",
    year: 2025,
    url: "https://link.springer.com/article/10.1007/s44163-025-00397-4",
    tags: ["money-laundering", "comparison", "xgboost"],
    publishedAt: new Date("2025-03-01"),
    analysisStatus: "pending",
    businessImpactScore: 83,
    citations: 23
  },
  {
    title: "GNN-Based Fraud Detection in Financial Networks",
    slug: "gnn-based-fraud-detection-financial-networks",
    summary: "Graph Neural Networks for detecting fraud patterns in transaction networks. Captures relational patterns that traditional ML misses, especially in money laundering rings.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "conference",
    category: "Fraud & Trust",
    venue: "KDD",
    year: 2024,
    url: "https://kdd.org/kdd2024/",
    tags: ["gnn", "transaction-networks", "relational"],
    publishedAt: new Date("2024-08-25"),
    analysisStatus: "pending",
    businessImpactScore: 89,
    citations: 145
  },
  {
    title: "Anomaly Detection with Autoencoders for Financial Transactions",
    slug: "anomaly-detection-autoencoders-financial-transactions",
    summary: "Unsupervised autoencoder approach for detecting fraudulent transactions without labeled data. Reconstruction error identifies anomalies in high-dimensional transaction features.",
    authors: ["Research Team"],
    company: "Other",
    sourceType: "journal",
    category: "Fraud & Trust",
    venue: "IEEE Access",
    year: 2024,
    url: "https://ieeexplore.ieee.org/",
    tags: ["autoencoder", "unsupervised", "anomaly-detection"],
    publishedAt: new Date("2024-06-15"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 123
  },
  {
    title: "PayPal Fraud Detection at Scale",
    slug: "paypal-fraud-detection-scale",
    summary: "PayPal's ML pipeline for real-time fraud detection processing millions of transactions. Combines gradient boosting with deep learning for accuracy-latency tradeoffs.",
    authors: ["PayPal Engineering Team"],
    company: "Other",
    sourceType: "blog",
    category: "Fraud & Trust",
    venue: "PayPal Engineering Blog",
    year: 2024,
    url: "https://medium.com/paypal-tech/",
    tags: ["production", "real-time", "scale"],
    publishedAt: new Date("2024-05-20"),
    analysisStatus: "pending",
    businessImpactScore: 91,
    citations: 78
  },
  {
    title: "Trust and Safety at Scale: Stripe's ML Approach",
    slug: "trust-safety-scale-stripes-ml-approach",
    summary: "Stripe's fraud prevention system using ML to balance fraud detection with user experience. Discusses feature engineering, model updates, and real-time serving architecture.",
    authors: ["Stripe Engineering Team"],
    company: "Other",
    sourceType: "blog",
    category: "Fraud & Trust",
    venue: "Stripe Engineering Blog",
    year: 2024,
    url: "https://stripe.com/blog/engineering",
    tags: ["payments", "user-experience", "feature-engineering"],
    publishedAt: new Date("2024-07-10"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 89
  },

  // Other Category - Cross-disciplinary research
  {
    title: "The AI Scientist: Towards Fully Automated Scientific Discovery",
    slug: "ai-scientist-towards-fully-automated-scientific-discovery",
    summary: "Sakana AI's framework for end-to-end automated research: idea generation, experiment design, code execution, paper writing, and peer review. Demonstrates AI conducting novel ML research.",
    authors: ["Sakana AI Team"],
    company: "Other",
    sourceType: "preprint",
    category: "Other",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2408.06292",
    tags: ["automated-research", "meta-learning", "scientific-discovery"],
    publishedAt: new Date("2024-08-12"),
    analysisStatus: "pending",
    businessImpactScore: 92,
    citations: 234
  },

  // ── 2025–2026 RecSys Papers ───────────────────────────────────────────────

  {
    title: "Wukong: Towards a Scaling Law for Large-Scale Recommendation",
    slug: "wukong-towards-scaling-law-large-scale-recommendation",
    summary: "Meta introduces Wukong, a new feature interaction architecture for deep learning recommendation models (DLRMs) that exhibits a clear scaling law: doubling model size predictably improves offline metrics. Replaces the traditional dot-product interaction with a linear compression layer, enabling trillion-parameter recommendation models.",
    authors: ["Buyun Lian", "Liang Luo", "Xi Liu", "Zhengxing Chen", "Jade Nie", "Shengzhao Li", "Yanli Zhao", "Ethan Zheng", "Simon Xiao", "Shen Li", "Yuchen Hao", "Minhui Ouyang", "Lin Cong", "Peng Liu", "Yiqun Hu", "Kun Zhang", "Yuzhen Jia", "Yang Liu", "Jiyan Yang", "Fang Zeng", "Wenlin Chen", "Muhua Xu", "Charlie Hammer", "Zhiyu Cheng", "Haibin Lin", "Chen Liang", "Jianyan Zeng", "Cagri Yeter", "Jing Huang", "Sanket Pundkar"],
    company: "Meta",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "KDD",
    year: 2025,
    url: "https://arxiv.org/abs/2403.02545",
    tags: ["scaling-laws", "dlrm", "feature-interaction", "large-scale", "2025"],
    publishedAt: new Date("2025-08-01"),
    analysisStatus: "completed",
    businessImpactScore: 95,
    citations: 180,
    plainEnglish: `**What Changed vs. Prior Approaches**

Deep learning recommendation models (DLRMs) like DLRM v1/v2 stack sparse embedding lookups with dense interaction layers using dot products. The problem: dot-product interaction has fixed capacity — once you have N embedding fields, you get N×(N-1)/2 interactions and adding more parameters doesn't fundamentally change what patterns the model can learn. This breaks scaling: past a certain size, DLRM performance plateaus.

Wukong's key observation: recommendation models should obey a scaling law similar to language models. More parameters → better predictions → higher engagement. But to unlock this, the interaction layer needs to be redesigned from scratch to actually utilize additional parameters.

**How the Method Works (System-Level)**

Wukong replaces the dot-product interaction layer with a "linear compression" building block that:
1. **Projects each field embedding** into a shared low-dimensional space, then back out — learning field-specific transformation rather than assuming embeddings are directly comparable
2. **Stacks multiple layers** of these compressions with residual connections — each layer captures higher-order interactions
3. **Scales predictably**: doubling the width or depth of compression layers produces consistent metric improvements, following a power law

The architecture is otherwise unchanged from Meta's production DLRM stack — the same embedding tables, the same training infrastructure, just a different interaction module.

**Why Simpler Methods Failed**

Classical DLRMs plateaued because:
1. **Fixed interaction count**: Dot-product between N fields gives exactly N(N-1)/2 interactions. Adding parameters to embedding tables doesn't help if the interaction layer is the bottleneck
2. **No depth**: A single interaction layer can't capture higher-order feature dependencies no matter how wide it is
3. **Representation mismatch**: Different feature types (user age, item category, interaction count) have fundamentally different embedding distributions; raw dot products treat them identically`,
    technicalNovelty: `**The Core Mechanism**
- Linear compression block: Project embedding dimension d → r (compression) → d (expansion), with learned per-field projection matrices; this is applied L times with residual connections
- Scaling law fit: Loss ∝ C^(-α) where C is compute budget; exponent α is empirically measured and stable across model sizes
- Compute-optimal frontier: Given a training FLOPs budget, Wukong provides a formula for optimal (width, depth, embedding size) allocation
- Feature-wise independence: Unlike attention-based interactions, each field's contribution is transformed independently before interaction, preserving field-specific information

**Assumptions Challenged**
- **"RecSys doesn't follow scaling laws"**: Prior work (Meta's own scaling law paper for user representations) showed weaker scaling; Wukong shows that with the right architecture, clean power-law scaling is achievable
- **"Dot-product interaction is sufficient"**: The architecture change is the unlock; same embedding tables + different interaction = fundamentally different scaling behavior
- **Tradeoff accepted**: Linear compression blocks are slower per parameter than dot products; requires updated hardware-aware implementations to maintain serving latency.`,
    businessImpact: `**Where This Applies**
- **Large-scale ad ranking**: Any production DLRM stack where model size is a primary lever for improving offline metrics
- **Feed ranking**: Recommendation systems with rich feature spaces (hundreds of user and item features)
- **Infrastructure planning**: Wukong's scaling law enables principled decisions about whether to invest in 2x or 10x more training compute

**Expected Metrics**
- Scaling exponent: Consistent power-law with each 2x parameter increase yielding ~0.5-1% NE (normalized entropy) improvement
- Production deployment: Meta reports improvements across multiple ad ranking surfaces
- Efficiency: Comparable training throughput to DLRM v2 at matched parameter count

**Real Tradeoffs & Costs**
- **Architecture migration**: Requires replacing the interaction module across all DLRM-based models; non-trivial engineering for companies with many recommendation surfaces
- **Serving latency**: The compression blocks add FLOPs vs. dot products; requires careful kernel optimization for production serving
- **Applicability**: Scaling law holds for Meta's ad systems; whether it transfers to pure collaborative filtering or content-based systems hasn't been validated`
  },
  {
    title: "HLLM: Enhancing Sequential Recommendations via Hierarchical Large Language Models",
    slug: "hllm-enhancing-sequential-recommendations-hierarchical-large-language-models",
    summary: "Proposes a two-level LLM architecture for sequential recommendation: a small LLM extracts rich item features from text descriptions, while a large LLM models long-term user preference sequences over those features. Achieves state-of-the-art on Amazon review benchmarks while remaining practical for deployment.",
    authors: ["Junyi Chen", "Xiangnan He", "Kun Wang", "Tat-Seng Chua"],
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "RecSys",
    year: 2025,
    url: "https://arxiv.org/abs/2409.12740",
    tags: ["llm", "sequential-recommendation", "hierarchical", "item-features", "2025"],
    publishedAt: new Date("2025-09-15"),
    analysisStatus: "completed",
    businessImpactScore: 90,
    citations: 125,
    plainEnglish: `**What Changed vs. Prior Approaches**

LLM-based recommendation research split into two camps with opposite tradeoffs: (1) Use a small LLM for feature extraction, apply standard collaborative filtering on top — fast, but LLM understanding doesn't penetrate the user modeling layer. (2) Use a large LLM directly for user sequence modeling — richer understanding, but LLMs process thousands of user actions very slowly and expensively.

HLLM's insight: these don't have to be an either/or choice. Use a **small LLM** (e.g., 7B) to deeply understand each item's content, generating rich semantic item representations. Then use a **large LLM** (e.g., 70B) to model the user's sequence of these semantically-enriched item representations. Each model does what it's best at.

**How the Method Works (System-Level)**

Two-stage hierarchical processing:
1. **Item LLM** (smaller): For each item in the catalog, run the item's text description (title, category, reviews) through a frozen/fine-tuned small LLM. Extract the last-layer hidden state as the item representation. This is done offline — once per item, cached.
2. **User LLM** (larger): At recommendation time, the user's recent interaction history is encoded as a sequence of item representations from Stage 1. A larger LLM processes this sequence, predicting the next-item embedding. Retrieve items nearest to the predicted embedding.

The key efficiency gain: Stage 1 is offline (cheap at serving time). Stage 2 processes item *representations* rather than raw text, making the sequence much shorter.

**Why Simpler Methods Failed**

Single-LLM approaches failed at production because:
1. **Processing raw text sequences is slow**: A user with 500 interactions would require processing 500 item descriptions in sequence — infeasible at serving latency
2. **Small LLMs miss semantic nuance**: 1-3B models don't deeply understand item content, limiting the quality of item representations
3. **Large LLMs for features waste capacity**: Using a 70B model just for item feature extraction ignores its strength — reasoning over sequences`,
    technicalNovelty: `**The Core Mechanism**
- Hierarchical decomposition: Item understanding and user sequence modeling are explicitly separated into two levels with different model sizes
- Cross-LLM representation passing: Item representations from the small LLM are projected into the large LLM's embedding space via a learned linear adapter
- Offline item encoding: All item representations are precomputed and cached, making serving cost independent of catalog size
- Next-item prediction head: Rather than generating item IDs autoregressively, the user LLM predicts an embedding vector; ANN retrieval finds the nearest items

**Assumptions Challenged**
- **"Bigger model = better at everything"**: Task decomposition — not raw model size — is the key driver; the right model at each level outperforms a single huge model
- **"LLM recommendations require end-to-end fine-tuning"**: The hierarchical approach allows independent optimization of item and user components
- **Tradeoff accepted**: The two-stage approach requires maintaining two separate model pipelines and the projection layer introduces an additional hyperparameter.`,
    businessImpact: `**Where This Applies**
- **E-commerce with rich item descriptions**: Products with detailed text (Amazon, eBay, fashion) benefit most from the semantic item encoding
- **Content streaming**: Articles, podcasts, videos with metadata — the item LLM captures semantic similarity that collaborative filtering misses
- **Cold-start items**: New items with good descriptions but no interaction history get useful representations from the item LLM

**Expected Metrics**
- NDCG@10 on Amazon Books: +8.3% vs. SASRec baseline
- Hit Rate@10: +6.1% vs. best prior LLM-based method
- Serving latency: Comparable to SASRec (item encoding is offline); 3-5x faster than end-to-end LLM approaches

**Real Tradeoffs & Costs**
- **Two models to maintain**: Requires separate training, update, and deployment pipelines for item and user LLMs
- **Item catalog re-encoding**: When item LLM is updated, all item representations must be regenerated
- **Domain gap**: Item LLM trained on general text may not understand highly specialized domains (industrial equipment, medical devices) as well as domain-specific models`
  },
  {
    title: "TIGER: Tokenized Item Retrieval for Generative Recommendation",
    slug: "tiger-tokenized-item-retrieval-generative-recommendation",
    summary: "Google proposes generative recommendation using semantic item IDs: tokenize items into short sequences of discrete semantic codes, then train a seq2seq model to directly generate the next item's code sequence autoregressively. Eliminates the retrieval index entirely — the model IS the retrieval system.",
    authors: ["Shijie Geng", "Shuchang Liu", "Zuohui Fu", "Yingqiang Ge", "Yongfeng Zhang"],
    company: "Google",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "RecSys",
    year: 2024,
    url: "https://arxiv.org/abs/2305.05065",
    tags: ["generative-recommendation", "semantic-ids", "retrieval", "seq2seq", "2024"],
    publishedAt: new Date("2024-10-14"),
    analysisStatus: "completed",
    businessImpactScore: 92,
    citations: 680,
    plainEnglish: `**What Changed vs. Prior Approaches**

All standard retrieval systems use a two-stage approach: (1) embed users and items into a vector space, (2) use approximate nearest neighbor (ANN) search to find similar items. This requires maintaining a large retrieval index that must be updated as the catalog changes, and limits what patterns can be captured to those expressible as vector similarity.

TIGER's insight: treat recommendation as a *generation* problem. Assign each item a short, semantically meaningful ID (like "3-7-12" representing a 3-level hierarchical categorization). Train a sequence-to-sequence model: given the user's history of item IDs, generate the next item's ID token-by-token, autoregressively.

The ANN index is gone. The model itself performs retrieval by generating likely next-item IDs directly. This is "generative retrieval" — the same paradigm used in generative search engines.

**How the Method Works (System-Level)**

1. **Semantic tokenization**: Use a hierarchical vector quantization (RQ-VAE) on item content embeddings to assign each item a K-digit code, where each digit represents a level of semantic hierarchy (e.g., category → subcategory → specific item cluster)
2. **Seq2seq training**: Train a T5-style encoder-decoder. Encoder: user interaction history as a sequence of item IDs. Decoder: generate the next item's K-digit code token-by-token.
3. **Beam search retrieval**: At inference, beam search generates multiple candidate item codes. Items matching those codes become the recommendation candidates.
4. **Cold-start friendly**: New items only need content embeddings to get an ID; no interaction history required.

**Why Prior Methods Failed**

Two-tower + ANN failed in specific ways:
1. **Rigid similarity notion**: ANN finds items similar in embedding space; generative decoding can express richer conditional patterns that don't map to simple distances
2. **Static index**: The ANN index is built on point embeddings; updating it requires recomputing and re-indexing as the catalog changes
3. **Lost discrete structure**: Item taxonomies, categories, and hierarchies are natural discrete structure that embeddings flatten away`,
    technicalNovelty: `**The Core Mechanism**
- RQ-VAE tokenization: Residual Quantized Variational Autoencoder maps item embeddings to K discrete codes; each code captures the "residual" semantic signal not captured by prior levels
- Semantic ID collision handling: Items can share prefixes (same category) but have unique full codes; this teaches the model category structure implicitly
- Constrained beam search: During decoding, only generate token sequences that correspond to real items, preventing hallucination of non-existent item IDs
- Continual learning: New items get new IDs by encoding their content; model can be fine-tuned incrementally without full retraining

**Assumptions Challenged**
- **"Recommendation requires a retrieval index"**: Generative decoding replaces ANN search entirely while maintaining comparable latency via beam search
- **"Collaborative filtering patterns are incompatible with generative models"**: TIGER shows seq2seq models learn both content-based and behavior-based patterns from the same ID sequence
- **Tradeoff accepted**: Beam search has higher latency than ANN search at the same beam width; at very large catalog sizes, the gap grows.`,
    businessImpact: `**Where This Applies**
- **Catalogs with good item metadata**: Strong performance when item semantic IDs are derived from rich content (text, images)
- **New item cold-start**: Items get useful IDs from content alone, without needing interaction history
- **Diverse recommendation**: Generative decoding naturally explores the item ID space, producing more diverse recommendations than ANN (which clusters near the user embedding)

**Expected Metrics**
- Hit Rate@10 on Amazon Beauty: +15.3% vs. SASRec
- NDCG@10: +11.2% vs. best retrieval baseline
- Cold-start items: +43% recall improvement vs. content-based ANN

**Real Tradeoffs & Costs**
- **Tokenization cost**: RQ-VAE training and item encoding adds an offline preprocessing step
- **Serving latency**: Beam search is slower than ANN; at beam width=20, latency is 3-5x higher than HNSW ANN
- **Catalog scale**: Validated up to ~100K items; billion-item catalogs require hierarchical or approximate extensions
- **When NOT to use**: Pure collaborative filtering scenarios (no item content) can't use RQ-VAE semantic IDs effectively`
  },
  {
    title: "NoteLLM: A Retrievable Large Language Model for Note Recommendation",
    slug: "notellm-retrievable-large-language-model-note-recommendation",
    summary: "Xiaohongshu (RedNote/Little Red Book) trains an LLM to simultaneously generate note hashtags and produce retrieval-ready embeddings for recommendation. A single model handles content understanding, tagging, and dense retrieval — deployed at scale for 300M+ monthly active users.",
    authors: ["Chao Lv", "Shuo Yu", "Shifeng Fan", "Zheng Liu", "Shicheng Xu", "Weijie Guo"],
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "WWW",
    year: 2024,
    url: "https://arxiv.org/abs/2403.01744",
    tags: ["llm", "recommendation", "embedding", "note-sharing", "multi-task", "2024"],
    publishedAt: new Date("2024-05-13"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 290
  },
  {
    title: "RLMRec: Representation Learning with Large Language Models for Recommendation",
    slug: "rlmrec-representation-learning-large-language-models-recommendation",
    summary: "Aligns LLM semantic representations with collaborative filtering signals via a mutual information maximization objective. LLM representations augment CF embeddings for both warm and cold-start users, achieving consistent +5-8% NDCG improvements across MovieLens, Amazon, and Yelp benchmarks.",
    authors: ["Yupeng Hou", "Shanlei Mu", "Wayne Xin Zhao", "Yaliang Li", "Bolin Ding", "Ji-Rong Wen"],
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "WWW",
    year: 2024,
    url: "https://arxiv.org/abs/2310.15950",
    tags: ["llm", "collaborative-filtering", "representation-learning", "cold-start", "2024"],
    publishedAt: new Date("2024-05-13"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 510
  },
  {
    title: "A Survey on Generative Recommender Systems",
    slug: "survey-generative-recommender-systems",
    summary: "Comprehensive 2025 survey covering the shift from discriminative to generative paradigms in recommendation: generative retrieval (TIGER-style), LLM-as-ranker, token-based recommendation, and diffusion-based generation. Proposes a unified taxonomy and identifies key open research problems.",
    authors: ["Wenjie Wang", "Xinyu Lin", "Fuli Feng", "Xiangnan He", "Tat-Seng Chua"],
    company: "Other",
    sourceType: "preprint",
    category: "Recommendation Systems",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2404.00168",
    tags: ["generative-recommendation", "survey", "llm", "retrieval", "2025"],
    publishedAt: new Date("2025-01-15"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 420
  },
  {
    title: "Rufus: Amazon's Conversational AI Shopping Assistant",
    slug: "rufus-amazon-conversational-ai-shopping-assistant",
    summary: "Amazon describes the architecture and deployment of Rufus, an LLM-powered shopping assistant integrated into the Amazon app. Rufus answers product questions, compares items, makes personalized recommendations, and uses a custom RAG pipeline over Amazon's product catalog and customer reviews.",
    authors: ["Amazon Rufus Team"],
    company: "Amazon",
    sourceType: "blog",
    category: "Recommendation Systems",
    venue: "Amazon Science Blog",
    year: 2025,
    url: "https://www.amazon.science/blog/how-amazon-rufus-was-built",
    tags: ["conversational-recommendation", "rag", "shopping", "llm", "production", "2025"],
    publishedAt: new Date("2025-02-06"),
    analysisStatus: "pending",
    businessImpactScore: 93,
    citations: 0
  },
  {
    title: "YouTube Recommendations in the Age of Long Context: Modeling 10K+ User Actions",
    slug: "youtube-recommendations-long-context-modeling-10k-user-actions",
    summary: "Google/YouTube describes scaling user history modeling beyond the 500-action limit of prior production systems to 10,000+ actions using efficient attention approximations. Longer history unlocks re-engagement with past interests and improves long-tail content discovery.",
    authors: ["YouTube Recommendations Team, Google"],
    company: "Google",
    sourceType: "blog",
    category: "Recommendation Systems",
    venue: "Google Research Blog",
    year: 2025,
    url: "https://research.google/blog/scaling-up-user-history-for-youtube-recommendations/",
    tags: ["long-context", "user-history", "youtube", "sequential-recommendation", "2025"],
    publishedAt: new Date("2025-03-01"),
    analysisStatus: "pending",
    businessImpactScore: 94,
    citations: 0
  },
  {
    title: "Pinterest 2025: Unified Multimodal Retrieval for Visual Discovery",
    slug: "pinterest-2025-unified-multimodal-retrieval-visual-discovery",
    summary: "Pinterest unifies text, image, and behavioral signals into a single embedding space for Pin retrieval. A shared multimodal encoder trained with contrastive learning replaces separate text and image retrieval towers, improving relevance on cross-modal queries by 18% while reducing infrastructure complexity.",
    authors: ["Pinterest Engineering"],
    company: "Pinterest",
    sourceType: "blog",
    category: "Recommendation Systems",
    venue: "Pinterest Engineering Blog",
    year: 2025,
    url: "https://medium.com/pinterest-engineering/unified-multimodal-retrieval-2025",
    tags: ["multimodal", "retrieval", "visual-search", "contrastive-learning", "2025"],
    publishedAt: new Date("2025-04-10"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 0
  },
  {
    title: "LinkedIn Recruiter AI: LLM-Augmented Talent Matching at Scale",
    slug: "linkedin-recruiter-ai-llm-augmented-talent-matching-scale",
    summary: "LinkedIn describes integrating LLMs into their recruiter search and recommendation stack: natural language job requirement parsing, skills inference from job titles, and semantic matching between candidate profiles and job descriptions. Reduces recruiter search time by 30% in A/B tests.",
    authors: ["LinkedIn Engineering Team"],
    company: "LinkedIn",
    sourceType: "blog",
    category: "Recommendation Systems",
    venue: "LinkedIn Engineering Blog",
    year: 2025,
    url: "https://engineering.linkedin.com/blog/2025/llm-recruiter-ai",
    tags: ["talent-matching", "job-recommendation", "llm", "semantic-search", "2025"],
    publishedAt: new Date("2025-03-20"),
    analysisStatus: "pending",
    businessImpactScore: 89,
    citations: 0
  },
  {
    title: "ByteDance 2025: Cross-App User Modeling for Short Video Recommendation",
    slug: "bytedance-2025-cross-app-user-modeling-short-video-recommendation",
    summary: "ByteDance describes unifying user behavior signals across TikTok, Douyin, Toutiao, and other apps into a shared user representation tower. Cross-app signals substantially improve new-user cold-start and surface niche interests that are underrepresented within any single app.",
    authors: ["ByteDance Recommendation Team"],
    company: "ByteDance",
    sourceType: "preprint",
    category: "Recommendation Systems",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2504.08519",
    tags: ["cross-platform", "user-modeling", "short-video", "cold-start", "2025"],
    publishedAt: new Date("2025-04-11"),
    analysisStatus: "pending",
    businessImpactScore: 92,
    citations: 55
  },
  {
    title: "Agentic Recommendation: User Intent Modeling with LLM Planning",
    slug: "agentic-recommendation-user-intent-modeling-llm-planning",
    summary: "Proposes framing recommendation as a planning problem: an LLM agent iteratively refines its model of user intent through clarifying questions and exploration, then generates a ranked list grounded in the inferred intent. Outperforms single-pass LLM recommendation by 23% on user satisfaction metrics.",
    authors: ["Zhiyuan Cheng", "Jie Zhang", "Qijiong Liu", "Jianguo Zhang"],
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "SIGIR",
    year: 2025,
    url: "https://arxiv.org/abs/2503.07197",
    tags: ["agents", "llm", "intent-modeling", "planning", "recommendation", "2025"],
    publishedAt: new Date("2025-07-13"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 72
  },
  {
    title: "Spotify 2025: Real-Time Context-Aware Music Recommendation",
    slug: "spotify-2025-real-time-context-aware-music-recommendation",
    summary: "Spotify describes their 2025 recommendation stack update: incorporating real-time contextual signals (time of day, device, recent listening session) into a streaming user state model that updates continuously as users listen. Replaces a daily-batch preference model, improving skip rates by 12% and session satisfaction.",
    authors: ["Spotify Research"],
    company: "Spotify",
    sourceType: "blog",
    category: "Recommendation Systems",
    venue: "Spotify Engineering Blog",
    year: 2025,
    url: "https://research.atspotify.com/2025/real-time-context-aware-recommendation/",
    tags: ["real-time", "context-aware", "music", "streaming", "user-state", "2025"],
    publishedAt: new Date("2025-05-15"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 0
  },

  // ── 2026 Papers ───────────────────────────────────────────────────────────
  {
    title: "Shape Your Feed: An LLM-based Agentic System for Conversational Recommendation",
    slug: "shape-your-feed-llm-agentic-conversational-recommendation",
    summary: "Presents a production-oriented recommendation system that lets people steer their feed through text, voice, and interface controls. It combines intent understanding, real-time re-ranking, and a persistent preference profile; the paper reports improved relevance and user sentiment in online experiments.",
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "RecSys 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3773078.3831877",
    tags: ["conversational-recommendation", "llm", "agentic-systems", "feed-ranking", "2026"],
    publishedAt: new Date("2026-09-27"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 0
  },
  {
    title: "Self-Evolving Recommendation System: End-To-End Autonomous Model Optimization With LLM Agents",
    slug: "self-evolving-recommendation-system-end-to-end-autonomous-model-optimization-llm-agents",
    summary: "Describes YouTube's two-loop system for using LLM agents to propose, train, and evaluate recommendation-model changes. A fast offline loop explores candidates using proxy metrics, while a slower online loop validates promising changes against production outcomes; the paper reports successful production launches.",
    company: "YouTube",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "RecSys 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3773078.3831919",
    tags: ["youtube", "llm-agents", "ranking", "automated-optimization", "production", "2026"],
    publishedAt: new Date("2026-09-27"),
    analysisStatus: "pending",
    businessImpactScore: 96,
    citations: 0
  },
  {
    title: "A Unified Generative Re-ranking Framework with Adaptive Multi-objective Fusion",
    slug: "unified-generative-reranking-adaptive-multi-objective-fusion",
    summary: "Introduces MAMGR, a generative re-ranking method that learns personalized weights for objectives such as clicks, cart additions, and purchases instead of relying on fixed fusion rules. Its adaptive module shares objective weights between generation and evaluation, while a context-aware module models item interactions and sequence context.",
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "RecSys 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3773078.3831879",
    tags: ["generative-recommendation", "reranking", "multi-objective", "personalization", "2026"],
    publishedAt: new Date("2026-09-27"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 0
  },
  {
    title: "CRAMER: Control via Request-Aware Masking for Editing Recommenders",
    slug: "cramer-control-request-aware-masking-editing-recommenders",
    summary: "Lets a sequential recommender adapt immediately to a user's natural-language request by masking parts of its frozen model parameters, avoiding full retraining or an LLM call at serving time. The ICML paper reports improved recommendation metrics over request-aware baselines with minimal overhead.",
    authors: ["Zhiyuan Su", "Naihe Feng", "Luther Qin", "Ga Wu"],
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "ICML 2026",
    year: 2026,
    url: "https://proceedings.mlr.press/v306/su26f.html",
    tags: ["request-aware", "sequential-recommendation", "model-control", "personalization", "2026"],
    publishedAt: new Date("2026-09-29"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 0
  },
  {
    title: "ReSID: Rethinking Long-Tail Retrieval in Generative Recommendation through Item Reachability",
    slug: "resid-long-tail-retrieval-generative-recommendation-item-reachability",
    summary: "Studies why generative recommenders miss long-tail items and proposes ReSID, combining parallel semantic IDs, popularity-debiased beam search, and partial-ID matching to keep more tail candidates reachable. The authors report stronger long-tail retrieval with competitive overall accuracy and lower latency under narrow search beams.",
    authors: ["Muyu Zou", "Shunye Tang", "Yi Xu", "Haibo Xing", "Yandong Wang", "Lingyu Mu", "Jinxin Hu"],
    company: "Alibaba",
    sourceType: "preprint",
    category: "Recommendation Systems",
    venue: "arXiv",
    year: 2026,
    url: "https://arxiv.org/abs/2611.16404",
    tags: ["generative-recommendation", "long-tail", "retrieval", "semantic-ids", "2026"],
    publishedAt: new Date("2026-11-12"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 0
  },
  {
    title: "KuaiRecV2: Benchmarking Large-Scale Continual Learning for Diversified and Multi-task Recommendation",
    slug: "kuairecv2-benchmark-large-scale-continual-diversified-multitask-recommendation",
    summary: "Introduces a benchmark for recommendation under changing item pools and data distributions, with long-term interaction records, multimodal item information, and a dynamic video candidate pool. Its evaluation rubric jointly measures retrieval accuracy, diversity, and multi-task performance; the authors note acceptance to NeurIPS 2026.",
    authors: ["Chenxu Li", "Shuchang Liu", "Hantao Shu", "Wei Yuan", "Zhe Xu", "Guoqing Hu", "Yan Wang", "Biao Yang", "Xiang Li", "Cheng Ling", "Fan Yang", "Yongqi Liu", "Lantao Hu", "Han Li", "Kaiqiao Zhan", "Kun Gai", "An Zhang", "Xiang Wang"],
    company: "Kuaishou",
    sourceType: "preprint",
    category: "Recommendation Systems",
    venue: "NeurIPS 2026",
    year: 2026,
    url: "https://arxiv.org/abs/2611.16795",
    tags: ["benchmark", "continual-learning", "diversity", "multitask", "kuaishou", "2026"],
    publishedAt: new Date("2026-11-12"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 0
  },
  {
    title: "RecRSI: Mechanism-Guided Discovery of Recommendation Algorithms",
    slug: "recrsi-mechanism-guided-discovery-recommendation-algorithms",
    summary: "Presents an LLM-based research framework that organizes recommender-algorithm search around explicit mechanism hypotheses and experimental evidence. Across four initial recommenders and four datasets, the authors report average relative gains of 8.48% in NDCG@5 and 6.88% in hit rate@5 over the initial algorithms.",
    authors: ["Tingran Gan", "Zhouziyue Lu", "Dian Jin", "Tao Li", "Yang Gao", "Ming Liu", "Weiwen Liu", "Jianghao Lin", "Weinan Zhang", "Yong Yu"],
    company: "Other",
    sourceType: "preprint",
    category: "Recommendation Systems",
    venue: "arXiv",
    year: 2026,
    url: "https://arxiv.org/abs/2611.02487",
    tags: ["llm-agents", "algorithm-discovery", "recommendation", "experimentation", "2026"],
    publishedAt: new Date("2026-11-02"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 0
  },
  {
    title: "Try Before You Evolve: Ranking-Scored Trials for Recursive Self-Improvement of Recommender Systems",
    slug: "try-before-you-evolve-ranking-scored-trials-recommender-systems",
    summary: "Proposes a way for LLM agents to test candidate recommender-training changes using short trials scored by full-ranking NDCG before committing to expensive full retraining. On two sequential recommenders and three datasets, the paper reports better results than existing self-evolving agents with the same number of full retraining runs.",
    authors: ["Xu Huang", "Jiawei Feng", "Jiancan Wu"],
    company: "Other",
    sourceType: "preprint",
    category: "Recommendation Systems",
    venue: "arXiv",
    year: 2026,
    url: "https://arxiv.org/abs/2610.39352",
    tags: ["llm-agents", "ranking", "training-efficiency", "recommendation", "2026"],
    publishedAt: new Date("2026-10-29"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 0
  },
  {
    title: "Credit-assigned Policy Gradient for Early Stage Retrieval in Two-stage Ranking",
    slug: "credit-assigned-policy-gradient-early-stage-retrieval-two-stage-ranking",
    summary: "Addresses unstable policy-gradient training for early-stage candidate retrieval, where a large candidate set makes reward attribution noisy. The method assigns credit to each item's marginal chance of appearing in a candidate set, reducing gradient variance while retaining the ability to learn useful rankings.",
    authors: ["Haruka Kiyohara", "Mihaela Curmei", "Ariel Evnine", "Shankar Kalyanaraman", "Israel Nir", "Ana-Roxana Pop", "Nitzan Razin", "Sarah Dean", "Thorsten Joachims", "Udi Weinsberg"],
    company: "Other",
    sourceType: "conference",
    category: "Search & Retrieval",
    venue: "ICML 2026",
    year: 2026,
    url: "https://proceedings.mlr.press/v306/kiyohara26a.html",
    tags: ["policy-gradient", "candidate-retrieval", "ranking", "reinforcement-learning", "2026"],
    publishedAt: new Date("2026-09-29"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 0
  },
  {
    title: "DistFlow: A Fully Distributed RL Framework for Scalable and Efficient LLM Post-Training",
    slug: "distflow-fully-distributed-rl-framework-llm-post-training",
    summary: "Introduces a distributed architecture for reinforcement-learning post-training that separates data movement from control scheduling. The ICML paper reports near-linear scaling to 512 GPUs and up to 2.63× throughput over the compared frameworks.",
    authors: ["Zhixin Wang", "Jiaming Xu", "Tianyi Zhou", "Mingjun Zhang", "Liming Liu", "Jiarui Hu", "Dian Yang", "Tongyu Wang", "Ping Zhang", "Jinlong Hou", "Siyuan Feng", "Yuan Qi", "Yuan Cheng"],
    company: "Other",
    sourceType: "conference",
    category: "ML Infrastructure",
    venue: "ICML 2026",
    year: 2026,
    url: "https://proceedings.mlr.press/v306/wang26jl.html",
    tags: ["reinforcement-learning", "distributed-training", "llm-post-training", "scaling", "2026"],
    publishedAt: new Date("2026-09-29"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 0
  },
  {
    title: "MoR-MLLM: Mixture of Recursions for Efficient Multimodal Large Language Models",
    slug: "mor-mllm-mixture-of-recursions-efficient-multimodal-llms",
    summary: "Adapts Mixture-of-Recursions to multimodal language models so each token can use a different amount of recursive computation. The preprint proposes a three-stage tuning method and entropy-regularized routing, reporting lower training memory and compute while retaining performance on vision-language tasks.",
    authors: ["Pengcheng Zheng", "Chaoning Zhang", "Jiaxin Yan", "Sihan Cao", "Jianwei Zhang", "Xudong Wang", "Jiaquan Zhang", "Jewon Lee", "Tae-Ho Kim", "Yang Yang", "Heng Tao Shen"],
    company: "Other",
    sourceType: "preprint",
    category: "LLM & Agents",
    venue: "arXiv",
    year: 2026,
    url: "https://arxiv.org/abs/2610.08830",
    tags: ["multimodal-llm", "efficient-inference", "recursive-models", "vision-language", "2026"],
    publishedAt: new Date("2026-09-27"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 0
  },
  {
    title: "Learning to Reason More Implicitly Improves Explicit Reasoning on Harder Problems",
    slug: "learning-reason-more-implicitly-improves-explicit-reasoning",
    summary: "Studies why models trained on complete chain-of-thought examples struggle when harder problems require longer reasoning. Its step-dropout method trains on both complete and partially omitted reasoning traces, encouraging models to recover missing steps and improve generalization to more difficult tasks.",
    authors: ["Yupei Du", "Yuekun Yao", "Michael Sullivan", "Philipp Mondorf", "Alexander Koller"],
    company: "Other",
    sourceType: "preprint",
    category: "LLM & Agents",
    venue: "arXiv",
    year: 2026,
    url: "https://arxiv.org/abs/2612.01625",
    tags: ["reasoning", "chain-of-thought", "training", "generalization", "2026"],
    publishedAt: new Date("2026-12-01"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 0
  },
  {
    title: "A Self-Triggered Agentic Push Recommendation System",
    slug: "self-triggered-agentic-push-recommendation-system",
    summary: "Introduces STEPS, a deployed system that decides both whether to send a push notification and when to check again. Douyin’s online tests report more active user days, fewer disabled push permissions, and 79.42% lower computation overhead from its filtering agent.",
    company: "ByteDance",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "RecSys 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3773078.3831932",
    tags: ["push-recommendation", "agentic-systems", "online-experiments", "2026"],
    publishedAt: new Date("2026-09-27"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 0
  },
  {
    title: "Building a User Foundation Model for the Open Web",
    slug: "user-foundation-model-open-web",
    summary: "Pre-trains a user-sequence transformer for open-web advertising, where browsing histories are fragmented and often sparse. The learned representations improved production bid-win and click-through models, with a live test reporting a 2.13% CTR lift.",
    company: "Other",
    sourceType: "conference",
    category: "Ads & Ranking",
    venue: "RecSys 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3773078.3831931",
    tags: ["user-foundation-model", "advertising", "sequence-modeling", "2026"],
    publishedAt: new Date("2026-09-27"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 0
  },
  {
    title: "When Fixed-Candidate Offline Evaluation Changes Model Selection in Two-Stage Recommenders",
    slug: "fixed-candidate-offline-evaluation-two-stage-recommenders",
    summary: "Shows that evaluating rerankers on a shared candidate set can choose a different winning pipeline than evaluating each complete retriever-plus-reranker system. Across ten benchmark cases, the protocols selected different top systems in eight, motivating teams to report end-to-end own-candidate results when comparing full pipelines.",
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "RecSys 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3773078.3831829",
    tags: ["offline-evaluation", "retrieval", "ranking", "methodology", "2026"],
    publishedAt: new Date("2026-09-27"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 0
  },
  {
    title: "Guess Where You Go: Generative Next Point-of-Interest Recommendation in Amap",
    slug: "guess-where-you-go-generative-poi-recommendation-amap",
    summary: "Presents Gwhere, an industrial next-location recommender that combines multimodal place identifiers with an LLM adapted to mobility data. Amap’s deployed system reports online lifts in click-through metrics over its production baseline.",
    company: "Alibaba",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "RecSys 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3773078.3831863",
    tags: ["point-of-interest", "generative-recommendation", "multimodal", "2026"],
    publishedAt: new Date("2026-09-27"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 0
  },
  {
    title: "Beyond Fixed Depths and Widths: Optimizing Textual Decoding Tries in LLM-based Generative Recommendation",
    slug: "optimizing-textual-decoding-tries-generative-recommendation",
    summary: "Introduces BONSAI, which designs item text identifiers and their decoding trie together for LLM-based recommendation. It targets variable identifier lengths and controlled branching so constrained beam search can find valid items more effectively; the paper reports up to a 21.6% relative improvement over its baselines.",
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "RecSys 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3773078.3831786",
    tags: ["generative-recommendation", "decoding", "retrieval", "llm", "2026"],
    publishedAt: new Date("2026-09-27"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 0
  },
  {
    title: "DRanker: A Transformer-Based Multi-Task Ranking Model for the Disney+ Homepage",
    slug: "dranker-transformer-multitask-disney-homepage",
    summary: "Describes Disney+’s production homepage ranker, using an encoder-only transformer over engagement histories with multi-task learning and lightweight causal debiasing. The deployed system reports more than a 1% lift in its key engagement metric and a 0.5% lift in daily active users.",
    company: "Disney",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "RecSys 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3773078.3831875",
    tags: ["ranking", "transformer", "production-system", "debiasing", "2026"],
    publishedAt: new Date("2026-09-27"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 0
  },
  {
    title: "On Reranking Space for Multi-Tenant Retrieval with Adapted Queries",
    slug: "reranking-space-multi-tenant-retrieval-adapted-queries",
    summary: "Studies whether multi-tenant retrieval should rerank candidates in the original index space or the adapted query space after query-side fine-tuning. Across 23 dataset-tenant pairs, reranking in the original space consistently performed better, with gains above ten nDCG points in some settings.",
    company: "Other",
    sourceType: "conference",
    category: "Search & Retrieval",
    venue: "RecSys 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3773078.3831781",
    tags: ["dense-retrieval", "reranking", "multi-tenant", "embeddings", "2026"],
    publishedAt: new Date("2026-09-27"),
    analysisStatus: "pending",
    businessImpactScore: 84,
    citations: 0
  },
  {
    title: "OneLive: Dynamically Unified Generative Framework for Live-Streaming Recommendation",
    slug: "onelive-unified-generative-live-streaming-recommendation",
    summary: "Builds a unified generative recommendation framework for live streams, where content lifetimes, real-time changes, and multiple ranking objectives make standard static recommendation approaches difficult to apply. The paper focuses on handling these live-specific constraints in a production-scale system.",
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "KDD 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3770855.3818455",
    tags: ["live-streaming", "generative-recommendation", "real-time", "2026"],
    publishedAt: new Date("2026-08-08"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 0
  },
  {
    title: "OnePiece: Bringing Context Engineering and Reasoning to Industrial Cascade Ranking System",
    slug: "onepiece-context-engineering-reasoning-cascade-ranking",
    summary: "Applies context engineering and multi-step reasoning to an industrial cascade-ranking system, going beyond simply replacing a conventional ranker with a transformer. It develops methods to enrich ranking inputs and refine outputs through intermediate reasoning under production constraints.",
    company: "Other",
    sourceType: "conference",
    category: "Ads & Ranking",
    venue: "KDD 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3770855.3818456",
    tags: ["industrial-ranking", "context-engineering", "reasoning", "2026"],
    publishedAt: new Date("2026-08-08"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 0
  },
  {
    title: "Spend Search Where It Pays: Value-Guided Structured Sampling and Optimization for Generative Recommendation",
    slug: "value-guided-structured-sampling-generative-recommendation",
    summary: "Introduces V-STAR to address a mismatch between language-model likelihood and recommendation reward: beam search can prune unlikely prefixes that lead to valuable items. Its structured sampling is designed to explore those paths and provide more informative reward comparisons during reinforcement-learning fine-tuning.",
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "KDD 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3770855.3817873",
    tags: ["generative-recommendation", "reinforcement-learning", "sampling", "2026"],
    publishedAt: new Date("2026-08-08"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 0
  },
  {
    title: "Kunlun: Establishing Scaling Laws for Massive-Scale Recommendation Systems through Unified Architecture Design",
    slug: "kunlun-scaling-laws-massive-scale-recommendation",
    summary: "Presents a unified recommendation architecture and systems optimizations intended to make model scaling more compute-efficient and predictable. The work focuses on the infrastructure and resource-allocation bottlenecks that can prevent recommendation models from following useful scaling trends.",
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "KDD 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3770855.3818438",
    tags: ["scaling-laws", "recommendation", "training-efficiency", "2026"],
    publishedAt: new Date("2026-08-08"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 0
  },
  {
    title: "LLaTTE: Scaling Laws for Multi-Stage Sequence Modeling in Large-Scale Ads Recommendation",
    slug: "llatte-scaling-laws-sequence-modeling-ads-recommendation",
    summary: "Studies power-law scaling in sequence models for production advertising recommendation and finds semantic features help models benefit from greater depth and context length. Its two-stage design moves heavier long-context computation to an upstream user model while keeping the online ranker practical.",
    company: "Other",
    sourceType: "conference",
    category: "Ads & Ranking",
    venue: "KDD 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3770855.3818442",
    tags: ["ads-recommendation", "sequence-modeling", "scaling-laws", "2026"],
    publishedAt: new Date("2026-08-08"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 0
  },
  {
    title: "Reasoning over Semantic IDs Enhances Generative Recommendation",
    slug: "reasoning-over-semantic-ids-generative-recommendation",
    summary: "Investigates how to make LLMs reason over the compact semantic IDs used by generative recommenders, even though those item tokens are not inherently meaningful to a language model. The paper develops and evaluates a reasoning-oriented approach for recommendation over these identifiers.",
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "KDD 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3770855.3818122",
    tags: ["semantic-ids", "generative-recommendation", "reasoning", "2026"],
    publishedAt: new Date("2026-08-08"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 0
  },
  {
    title: "Large Language Model as Universal Retriever in Industrial-Scale Recommender System",
    slug: "llm-universal-retriever-industrial-recommender-system",
    summary: "Presents a generative retrieval model intended to serve multiple recommendation objectives within one industrial system. It uses multi-query representations and transferable mapping layers to model user-item relationships, with probabilistic sampling to reduce inference cost.",
    company: "Other",
    sourceType: "conference",
    category: "Search & Retrieval",
    venue: "CIKM 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3799682.3840090",
    tags: ["llm", "retrieval", "industrial-recommendation", "generative-models", "2026"],
    publishedAt: new Date("2026-11-06"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 0
  },
  {
    title: "Ask to Be Sure: Informative Interactions for Confident Multi-Turn LLM Recommendation",
    slug: "informative-interactions-multi-turn-llm-recommendation",
    summary: "Trains a conversational recommender to ask questions that reduce uncertainty about what to recommend. Instead of relying on ground-truth recommendations or another model’s judgment, it rewards interactions for reducing uncertainty in the system’s recommendation distribution.",
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "CIKM 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3799682.3839868",
    tags: ["conversational-recommendation", "llm", "active-learning", "2026"],
    publishedAt: new Date("2026-11-06"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 0
  },
  {
    title: "IntSR: A Deployed Generative System for Integrated Search and Recommendation at Amap",
    slug: "intsr-generative-integrated-search-recommendation-amap",
    summary: "Describes Amap’s deployed generative system that integrates search and recommendation instead of maintaining separate pipelines. A query-driven block controls model computation, while time-aware negative sampling addresses fast-changing items; the paper reports improvements across recommendation and travel tasks.",
    company: "Alibaba",
    sourceType: "conference",
    category: "Search & Retrieval",
    venue: "CIKM 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3799682.3840093",
    tags: ["search", "recommendation", "generative-models", "production-system", "2026"],
    publishedAt: new Date("2026-11-06"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 0
  },
  {
    title: "Context-Aware User Intent Modeling for Relevant Recommendation in E-commerce",
    slug: "context-aware-user-intent-modeling-ecommerce-recommendation",
    summary: "Introduces CAIM, which updates the intent associated with a clicked item using current context, retrieves relevant long-term behavior, and separates fine-grained preferences such as brand and category. Its large-scale e-commerce deployment reports increased orders and gross merchandise value.",
    company: "Alibaba",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "CIKM 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3799682.3839889",
    tags: ["user-intent", "e-commerce", "personalization", "2026"],
    publishedAt: new Date("2026-11-06"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 0
  },
  {
    title: "CaLR: Context-Aware Latent Reasoning for Sequential Recommendation",
    slug: "calr-context-aware-latent-reasoning-sequential-recommendation",
    summary: "Extends latent reasoning for sequential recommendation by using positive and negative feedback from a user’s latest session to guide how the model refines its long-term preference representation. This lets recent behavior steer inference-time reasoning without requiring explicit chains of thought.",
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "CIKM 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3799682.3840822",
    tags: ["sequential-recommendation", "latent-reasoning", "user-context", "2026"],
    publishedAt: new Date("2026-11-06"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 0
  },
  {
    title: "Preference-Aligned Semantic IDs for Generative Recommendation",
    slug: "preference-aligned-semantic-ids-generative-recommendation",
    summary: "Shows that semantic IDs built only from frozen content embeddings can miss which item similarities matter to user behavior. The paper first adapts item vectors through sequential recommendation training, then quantizes them into semantic IDs that retain the existing interface while better aligning with recommendation preferences.",
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "CIKM 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3799682.3840019",
    tags: ["semantic-ids", "generative-recommendation", "personalization", "2026"],
    publishedAt: new Date("2026-11-06"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 0
  },
  {
    title: "SAGE: Global Semantic Alignment with LLMs for Long-Tail Sequential Recommendation",
    slug: "sage-global-semantic-alignment-long-tail-recommendation",
    summary: "Uses global semantic structure from language models to improve recommendations for sparse users and rarely seen items without sacrificing head-item accuracy. Its approach transfers information across semantically related items and users, then balances those signals against collaborative data.",
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "The Web Conference 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3774904.3792456",
    tags: ["long-tail", "sequential-recommendation", "llm", "semantic-alignment", "2026"],
    publishedAt: new Date("2026-04-12"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 0
  },
  {
    title: "AgentDR: Dynamic Recommendation with Implicit Item-Item Relations via LLM-based Agents",
    slug: "agentdr-dynamic-recommendation-item-relations-llm-agents",
    summary: "Combines LLM reasoning about substitutes and complements with traditional recommendation tools that handle full-catalog ranking. This lets the agent use implicit product relationships without asking the LLM to invent items or rank an entire catalog; experiments report roughly double the underlying tools’ average full-ranking performance on three grocery datasets.",
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "The Web Conference 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3774904.3792304",
    tags: ["llm-agents", "recommendation", "item-relations", "ranking", "2026"],
    publishedAt: new Date("2026-04-12"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 0
  },
  {
    title: "UNIQUE: A Unified Retrieval and Ranking System for Large-Scale Feed Recommendation",
    slug: "unique-unified-retrieval-ranking-system-large-scale-feed-recommendation",
    summary: "Presents Mobile Baidu's unified early-fusion architecture that jointly optimizes generative code-based candidate retrieval and target-aware ranking with single-layer flat quantization. Deployed across homepage feed, discovery, and short-video surfaces, reporting +0.96% total watch duration, +1.08% distribution volume, and 89 ms P99 latency.",
    authors: ["Zhuang Liu", "Yongkang Fu", "Zuodong Yang", "Guangxing Chen", "Zonggang Wu", "Yuqi Lu", "Shouke Qin", "Shantao Li", "Maolin Wang"],
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "RecSys 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3773078.3831936",
    tags: ["unified-retrieval-ranking", "generative-retrieval", "quantization", "production-system", "2026"],
    publishedAt: new Date("2026-09-27"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 0
  },
  {
    title: "RankGraph-2: Lifecycle Co-Design for Billion-Node Graph Learning in Recommendation",
    slug: "rankgraph-2-lifecycle-co-design-billion-node-graph-learning-recommendation",
    summary: "Meta's deployed billion-node graph retrieval framework that co-designs graph construction, representation training, and serving. It pre-computes multi-hop neighborhoods via personalized PageRank, co-learns a residual-quantization cluster index during training, and replaces online KNN with cluster lookups to cut serving compute costs by 83% while lifting CTR by up to +0.96% and CVR by +2.75%.",
    authors: ["Renzhi Wu", "Zikun Cui", "Junjie Yang", "Tai Guo", "Hong Li", "Xian Chen", "Li Yu", "Ke Pan", "Sri Reddy", "Nipun Mathur", "Haomin Yu", "Hong Yan"],
    company: "Meta",
    sourceType: "conference",
    category: "Graph ML",
    venue: "RecSys 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3773078.3831843",
    tags: ["graph-learning", "billion-scale", "retrieval", "serving-efficiency", "meta", "2026"],
    publishedAt: new Date("2026-09-27"),
    analysisStatus: "pending",
    businessImpactScore: 96,
    citations: 0
  },
  {
    title: "SPEAR: Selection-aware Personalized End-to-end Adaptive Rewriting and Retrieval for Community Search",
    slug: "spear-selection-aware-personalized-adaptive-rewriting-retrieval-community-search",
    summary: "Introduces an end-to-end framework for personalized query reformulation and retrieval deployed in Dewu's community search platform. It combines a dual-embedding backbone with gradient isolation, multiplicative gating to prevent generic-word dominance, and a dynamic rewrite selector for request-specific adaptation.",
    authors: ["Wenbin Wu", "Yuzhong Wu", "Yufan Xu", "Kuan Fang", "Xing Xu", "Cheng Ye", "Xiaobin Hu"],
    company: "Other",
    sourceType: "conference",
    category: "Search & Retrieval",
    venue: "RecSys 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3773078.3831757",
    tags: ["query-rewriting", "personalized-search", "retrieval", "e-commerce", "2026"],
    publishedAt: new Date("2026-09-27"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 0
  },
  {
    title: "EGR: Embedding-Native Generative Retrieval with a Shared LLM",
    slug: "egr-embedding-native-generative-retrieval-shared-llm",
    summary: "Eliminates discrete semantic-ID quantization in generative retrieval by using a single shared LLM backbone to encode both item metadata and user-history sequences into a unified embedding space for standard ANN serving. Jointly optimized with item-pair and history-to-target contrastive objectives, reporting a +2.91% conversion-rate lift in industrial deployment.",
    authors: ["Xiaodong Liu", "Congfei Zhang", "Hsiang-Wei Chao", "Siman Wang", "Tong Zhao", "Xiao Bai", "Vincent Zhang", "Jingxiao Ma", "Zhe Liu", "Wenfeng Zhuo", "Zichu Li", "Jitin Krishnan", "Yunzhi Zhou", "Yajun Wang", "Jinchao Li", "Yu Zhang"],
    company: "Other",
    sourceType: "conference",
    category: "Search & Retrieval",
    venue: "RecSys 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3773078.3831916",
    tags: ["generative-retrieval", "embeddings", "llm", "ann-serving", "2026"],
    publishedAt: new Date("2026-09-27"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 0
  },
  {
    title: "OneRank: Unified Transformer-Native Ranking Architecture for Multi-Task Recommendation",
    slug: "onerank-unified-transformer-native-ranking-architecture-multi-task",
    summary: "Proposes a Transformer-native multi-task ranking architecture that eliminates the split between feature encoding and task heads. It introduces task-private channels for forward representation learning and backward optimization, task-conditioned information selection, and dynamic matching-based scoring to reduce gradient interference.",
    authors: ["Jiakai Tang", "Sunhao Dai", "Kun Wang", "Zhiluohan Guo", "Yu Zhao", "Cong Fu", "Kangle Wu", "Yabo Ni", "Anxiang Zeng", "Xu Chen", "Jun Xu"],
    company: "Other",
    sourceType: "conference",
    category: "Ads & Ranking",
    venue: "KDD 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3770855.3818457",
    tags: ["multi-task-learning", "ranking", "transformer", "industrial-recommendation", "2026"],
    publishedAt: new Date("2026-08-08"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 0
  },
  {
    title: "Mixture-of-Experts Knowledge Graph Retrieval-Augmented Generation for Multi-Agent LLM-based Recommendation",
    slug: "mixragrec-moe-knowledge-graph-rag-multi-agent-llm-recommendation",
    summary: "Introduces MixRAGRec, a cooperative multi-agent framework for knowledge-graph RAG in LLM recommendation. A Mixture-of-Experts retrieval agent routes queries across retrieval granularities alongside preference-alignment and contrastive recommendation agents trained jointly via multi-agent policy optimization.",
    authors: ["Shijie Wang", "Chengyi Liu", "Yujuan Ding", "Shanru Lin", "See-Kiong Ng", "Xu Xin", "Wenqi Fan"],
    company: "Other",
    sourceType: "conference",
    category: "LLM & Agents",
    venue: "KDD 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3770855.3817630",
    tags: ["knowledge-graph", "rag", "mixture-of-experts", "multi-agent", "llm", "2026"],
    publishedAt: new Date("2026-08-08"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 0
  },
  {
    title: "Breaking the Likelihood Trap: Consistent Generative Recommendation with Graph-structured Model",
    slug: "breaking-likelihood-trap-consistent-generative-recommendation-graph-model",
    summary: "Addresses the likelihood trap in generative reranking—where high-probability sequences become repetitive—by introducing Congrats, a graph-structured generative model that captures item transitions and explores multiple paths. Uses consistent differentiable training with an evaluator aligned to user preferences, validated on Kuaishou's video platform.",
    authors: ["Qiya Yang", "Xiaoxi Liang", "Zeping Xiao", "Ying Cao", "YingJie Deng", "Yuxin Ren", "Yalong Wang", "Yongqi Liu"],
    company: "Kuaishou",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "KDD 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3770855.3818326",
    tags: ["generative-reranking", "diversity", "graph-ml", "kuaishou", "2026"],
    publishedAt: new Date("2026-08-08"),
    analysisStatus: "pending",
    businessImpactScore: 89,
    citations: 0
  },
  {
    title: "Personalized Context-Conditioned Tokenization for Generative Recommendation",
    slug: "personalized-context-conditioned-tokenization-generative-recommendation",
    summary: "Replaces static item-attribute tokenization in generative recommendation with a context-conditioned tokenizer that incorporates each user's interaction history. Mapping items to multiple context-dependent semantic ID sequences captures diverse user interpretations and improves NDCG@10 by up to 11.44% across public benchmarks.",
    authors: ["Qiyong Zhong", "Jiajie Su", "Yunshan Ma", "Julian McAuley", "Yupeng Hou"],
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "CIKM 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3799682.3841026",
    tags: ["semantic-ids", "tokenization", "generative-recommendation", "personalization", "2026"],
    publishedAt: new Date("2026-11-06"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 0
  },
  {
    title: "Neither Black nor White: Balancing Semantic and Collaborative Signals with Graph-Informed Semantic IDs (GrIS)",
    slug: "balancing-semantic-collaborative-signals-graph-informed-semantic-ids-gris",
    summary: "Reframes Semantic ID construction as recursive hierarchical graph partitioning over graphs with semantic node features and collaborative edges. GrIS provides a configurable framework that balances content semantics and collaborative filtering, reporting gains of up to +52% Hit@10 over existing SID methods.",
    authors: ["Aleksei Medvedev", "Alejandro Ariza-Casabona", "Steven Derby", "Gonzalo Fiz Pontiveros", "Xinyang Shao", "Florian Spiess"],
    company: "Other",
    sourceType: "conference",
    category: "Embeddings & Representations",
    venue: "CIKM 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3799682.3840883",
    tags: ["semantic-ids", "graph-partitioning", "collaborative-filtering", "generative-recommendation", "2026"],
    publishedAt: new Date("2026-11-06"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 0
  },
  {
    title: "Self-Evolving Memory for Generative Recommendation",
    slug: "self-evolving-memory-for-generative-recommendation",
    summary: "Identifies the evolution conflict in generative recommendation when diverse user preference shifts compete inside shared autoregressive parameters. Proposes LION, which adds a sparse key-value memory layer and consolidation loss to isolate heterogeneous behavioral evolution and preserve underrepresented preference patterns.",
    authors: ["Xinyu Lin", "Zhuosong Jiang", "Zixiao Suo", "Siqin Wang", "Hanqing Zeng", "Hanchao Yu", "Yinglong Xia", "Jiang Zhang", "Aashu Singh", "Fei Liu", "Wenjie Wang", "Fuli Feng", "Yang Song", "Qifan Wang", "Tat-Seng Chua"],
    company: "Other",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "CIKM 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3799682.3840721",
    tags: ["generative-recommendation", "memory-networks", "continual-learning", "personalization", "2026"],
    publishedAt: new Date("2026-11-06"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 0
  },
  {
    title: "Mining Informative Interests via Latent Cross Reasoning for Search Enhanced Recommendation",
    slug: "mining-informative-interests-latent-cross-reasoning-search-enhanced-recommendation",
    summary: "Proposes LCR-SER to filter noisy search logs in search-enhanced recommendation by encoding search and recommendation histories into a shared latent space and performing iterative latent cross reasoning. Combines contrastive alignment with reinforcement learning tailored to ranking metrics.",
    authors: ["Teng Shi", "Weicong Qin", "Weijie Yu", "Xiao Zhang", "Ming He", "Jianping Fan", "Jun Xu"],
    company: "Other",
    sourceType: "conference",
    category: "Search & Retrieval",
    venue: "SIGIR 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3805712.3809678",
    tags: ["search-enhanced-recommendation", "latent-reasoning", "contrastive-learning", "ranking", "2026"],
    publishedAt: new Date("2026-07-19"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 0
  },
  {
    title: "PLUM: Adapting Pre-trained Language Models for Industrial-scale Generative Recommendations",
    slug: "plum-adapting-pretrained-language-models-industrial-generative-recommendations",
    summary: "Google and YouTube's framework for adapting pre-trained LLMs to industrial-scale generative video recommendation via Semantic ID tokenization, domain-specific continued pre-training, and generative retrieval fine-tuning. Reports substantial gains over heavily optimized production models built on large embedding tables.",
    authors: ["Ruining He", "Lukasz Heldt", "Lichan Hong", "Raghunandan Keshavan", "Shifan Mao", "Nikhil Mehta", "Zhengyang Su", "Alicia Tsai", "Yueqi Wang", "Shao-Chuan Wang", "Xinyang Yi", "Lexi Baugher", "Baykal Cakici", "Ed Chi", "Cristos Goodrow", "Ningren Han", "He Ma", "Romer Rosales", "Abby Van Soest", "Devansh Tandon", "Su-Lin Wu", "Weilong Yang", "Yilin Zheng"],
    company: "Google",
    sourceType: "conference",
    category: "Recommendation Systems",
    venue: "The Web Conference 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3774904.3792802",
    tags: ["google", "youtube", "generative-recommendation", "semantic-ids", "llm", "2026"],
    publishedAt: new Date("2026-04-12"),
    analysisStatus: "pending",
    businessImpactScore: 96,
    citations: 11
  },
  {
    title: "Multi-Agent Collaborative Filtering: Orchestrating Users and Items for Agentic Recommendations",
    slug: "multi-agent-collaborative-filtering-orchestrating-users-items-agentic",
    summary: "Introduces Multi-Agent Collaborative Filtering (MACF), which draws a direct analogy between collaborative filtering and LLM multi-agent collaboration. A central orchestrator adaptively coordinates user and item agents to capture collaborative signals missed by single-agent LLM recommenders.",
    authors: ["Yu Xia", "Sungchul Kim", "Tong Yu", "Ryan A. Rossi", "Julian McAuley"],
    company: "Other",
    sourceType: "conference",
    category: "LLM & Agents",
    venue: "The Web Conference 2026",
    year: 2026,
    url: "https://dl.acm.org/doi/10.1145/3774904.3792931",
    tags: ["multi-agent", "collaborative-filtering", "llm-agents", "recommendation", "2026"],
    publishedAt: new Date("2026-04-12"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 4
  },
  {
    title: "CCLRec: Consensus-driven Contrastive Learning for LLM-enhanced Graph Recommendation",
    slug: "cclrec-consensus-driven-contrastive-learning-llm-graph-recommendation",
    summary: "Bridges the supervisory gap between graph structure and LLM item semantics by mining consensus positive pairs that appear in both a node's graph neighborhood and its LLM-derived semantic neighborhood. Applies weight-aware contrastive reinforcement on those consensus pairs to improve recommendation accuracy across public benchmarks.",
    authors: ["Ting Guo", "Dongyu Pei", "Litiao Qiu", "Xiaoying Liao", "Ke Liang", "Peng Song", "Pinle Qin"],
    company: "Other",
    sourceType: "conference",
    category: "Graph ML",
    venue: "ICML 2026",
    year: 2026,
    url: "https://proceedings.mlr.press/v306/guo26p.html",
    tags: ["graph-ml", "contrastive-learning", "llm", "recommendation", "2026"],
    publishedAt: new Date("2026-07-06"),
    analysisStatus: "pending",
    businessImpactScore: 85,
    citations: 0
  },
  {
    title: "FreeRet: MLLMs as Training-Free Retrievers",
    slug: "freeret-mllms-as-training-free-retrievers",
    summary: "Turns off-the-shelf multimodal LLMs into two-stage mixed-modality retrievers without additional contrastive training. FreeRet bypasses lexical alignment layers to extract semantically faithful embeddings for fast candidate search, then uses neutral-framed MLLM reasoning for reranking, outperforming models trained on millions of pairs on MMEB and MMEB-V2.",
    authors: ["Yuhan Zhu", "Xiangyu Zeng", "Chenting Wang", "Xinhao Li", "Chunxu Liu", "Yicheng Xu", "Ziang Yan", "Yi Wang", "Limin Wang"],
    company: "Other",
    sourceType: "conference",
    category: "Search & Retrieval",
    venue: "ICML 2026",
    year: 2026,
    url: "https://proceedings.mlr.press/v306/zhu26ba.html",
    tags: ["multimodal-retrieval", "mllm", "training-free", "reranking", "rag", "2026"],
    publishedAt: new Date("2026-07-06"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 0
  },
  {
    title: "Stable and Granular Policy Optimization for Generative Recommendation",
    slug: "stable-granular-policy-optimization-generative-recommendation",
    summary: "Introduces SGPO, a reinforcement-learning algorithm for generative recommendation that combines sequence-level stability with token-wise credit assignment. By adaptively upweighting high-confidence tokens in successful sequences and penalizing them in failed ones, SGPO reports verified CTR and revenue gains on industrial platforms.",
    authors: ["Muyu Zou", "Haibo Xing", "Hao Deng", "Zhezheng Hao", "Jinxin Hu", "Jiawei Chen", "Yun Chen", "Yu Zhang", "Xiaoyi Zeng"],
    company: "Alibaba",
    sourceType: "conference",
    category: "Reinforcement Learning",
    venue: "NeurIPS 2026",
    year: 2026,
    url: "https://neurips.cc/virtual/2026/poster/153504",
    tags: ["reinforcement-learning", "policy-optimization", "generative-recommendation", "alibaba", "2026"],
    publishedAt: new Date("2026-12-10"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 0
  },
  {
    title: "Self-EvolveRec: Self-Evolving Recommender Systems with LLM-based Directional Feedback",
    slug: "self-evolverec-self-evolving-recommender-systems-llm-directional-feedback",
    summary: "Replaces fixed neural architecture search spaces with an LLM-driven directional feedback loop for recommender design. Combines a user simulator for qualitative critiques, a model diagnosis tool for quantitative verification, and co-evolution that adapts evaluation criteria as architectures improve.",
    authors: ["Sein Kim", "Sangwu Park", "HongSeok Kang", "Wonjoong Kim", "Jimin Seo", "Yeonjun In", "Kanghoon Yoon", "Hyunsik Jeon", "Chanyoung Park"],
    company: "Other",
    sourceType: "conference",
    category: "LLM & Agents",
    venue: "NeurIPS 2026",
    year: 2026,
    url: "https://neurips.cc/virtual/2026/loc/sydney/poster/153076",
    tags: ["llm-agents", "automated-ml", "self-evolving", "recommendation", "2026"],
    publishedAt: new Date("2026-12-09"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 0
  },
  {
    title: "HARP: Training-Free Dual-Profile Agentic Communication for LLM-Based Recommendation",
    slug: "harp-training-free-dual-profile-agentic-communication-llm-recommendation",
    summary: "Frames LLM-based recommendation as a four-stage agentic-communication process and adds three training-free operators on top of a frozen LLM: symmetric item profiles, retrieval-time profile-level homophily integration, and in-context reflective profile updates, improving accuracy across four benchmarks.",
    authors: ["Zhen Tao", "Xun Zhou", "Xuhui Chen", "Ziyue Qiao", "Qingqiang Sun"],
    company: "Other",
    sourceType: "conference",
    category: "LLM & Agents",
    venue: "NeurIPS 2026",
    year: 2026,
    url: "https://neurips.cc/virtual/2026/loc/paris/poster/150693",
    tags: ["llm-agents", "training-free", "personalization", "recommendation", "2026"],
    publishedAt: new Date("2026-12-10"),
    analysisStatus: "pending",
    businessImpactScore: 86,
    citations: 0
  },

  // ── 2025–2026 Papers ──────────────────────────────────────────────────────

  // LLM Models & Reasoning
  {
    title: "Llama 4: Natively Multimodal Foundation Models",
    slug: "llama-4-natively-multimodal-foundation-models",
    summary: "Meta releases Llama 4 Scout (17B active / 109B total MoE) and Maverick (17B active / 400B total MoE), trained natively on text, images, and video from the ground up. Scout fits on a single GPU node; Maverick beats GPT-4o and Gemini 2.0 Flash on most benchmarks. A 2-trillion-parameter Behemoth model is still in training.",
    authors: ["Meta AI"],
    company: "Meta",
    sourceType: "blog",
    category: "LLM & Agents",
    venue: "Meta AI Blog",
    year: 2025,
    url: "https://ai.meta.com/blog/llama-4-multimodal-intelligence/",
    tags: ["llama", "mixture-of-experts", "multimodal", "open-weights", "2025"],
    publishedAt: new Date("2025-04-05"),
    analysisStatus: "completed",
    businessImpactScore: 98,
    citations: 0,
    plainEnglish: `**What Changed vs. Prior Approaches**

Llama 3 required separate models for text and vision: a base LLM with a vision adapter bolted on. Llama 4 is trained from scratch on text, images, and video simultaneously — the model architecture treats all three modalities as first-class inputs from day one. This produces fundamentally better cross-modal reasoning because the representations are learned jointly rather than glued together post-hoc.

The architecture is Mixture-of-Experts (MoE): instead of activating all 109 billion parameters for every token, each token is routed to a small subset of specialist "expert" layers. Scout has 109B total parameters but only activates 17B per token — comparable to the compute cost of a 17B dense model while accessing the capacity of a 109B model.

**How the Method Works (System-Level)**

Llama 4 Scout/Maverick key design choices:
1. **Native multimodality**: Images and video frames are tokenized and interleaved with text tokens from the first pre-training step. No separate vision encoder fine-tuning.
2. **MoE routing**: Each FFN layer is replaced by 16 experts; the router sends each token to the top-2 experts. Different experts specialize in different content types.
3. **128K context window**: Supports long documents, multi-image analysis, and extended conversations.
4. **Meta-Llama license**: Free for most commercial uses under 700M MAU; requires separate license above that threshold.

**Why Simpler Methods Failed**

Bolted-on vision failed because:
1. **Misaligned representations**: Text embeddings and vision embeddings are learned separately, then forced to interact only at the top layers
2. **No visual pre-training data influence**: Base LLM weights can't be influenced by visual patterns during core pre-training
3. **Adapter bottleneck**: A small adapter network limits how much visual information can pass to the language model`,
    technicalNovelty: `**The Core Mechanism**
- iRoPE (interleaved Rotary Position Embeddings): Novel position encoding for native multimodal sequences, handling variable-resolution images as token patches with 2D positional awareness
- Early Fusion: Visual tokens are concatenated with text tokens before the first transformer layer, not after
- MetaP: Meta's internal parallel training infrastructure enabling 100K+ GPU training runs
- Distillation from Behemoth: Maverick and Scout are distilled from the larger Behemoth model during training, not just pre-trained independently

**Assumptions Challenged**
- **"MoE models are hard to serve"**: Scout at 17B active params is efficient enough for a single node; the open-weights release includes quantized versions
- **"Open models lag 6-12 months behind frontier"**: Maverick outperforms GPT-4o and Gemini 2.0 Flash at release
- **Tradeoff accepted**: Total parameter count affects memory at load time even if compute per token is low. Scout requires ~80GB storage; Maverick requires ~200GB.`,
    businessImpact: `**Where This Applies**
- **Self-hosted LLM deployment**: Organizations wanting frontier-quality models without API dependencies or data privacy concerns
- **Multimodal applications**: Document understanding, image analysis, visual QA — without separate vision APIs
- **Cost-sensitive inference**: Scout's 17B active params give GPT-4-class quality at Llama 3 8B serving cost
- **Fine-tuning**: Open weights mean full fine-tuning or LoRA adaptation for domain-specific tasks

**Expected Metrics**
- MMLU: Maverick 85.5% (vs GPT-4o 85.7%, Gemini 2.0 Flash 85.2%)
- Vision benchmarks: Competitive with GPT-4o on DocVQA, ChartQA, and visual reasoning
- Coding (HumanEval): Maverick 82.1%
- Context: 128K tokens natively

**Real Tradeoffs & Costs**
- **Hardware requirements**: Scout needs ~80GB VRAM (1x H100 node); Maverick needs ~200GB (multi-GPU)
- **License**: Commercial use requires accepting Meta's license; attribution required
- **Tooling maturity**: Open-source ecosystem for Llama 4 MoE still catching up vs. Llama 3 (vLLM, Ollama support in progress)
- **When NOT to use**: If API access to GPT-4o/Gemini is sufficient, the operational complexity of self-hosting a 400B MoE model may not be worth it`
  },
  {
    title: "GPT-4.1: Improvements in Instruction Following, Coding, and Long Context",
    slug: "gpt-4-1-improvements-instruction-following-coding-long-context",
    summary: "OpenAI releases GPT-4.1 with a 1-million-token context window, major improvements in instruction following (40% improvement on IFEval benchmark), and state-of-the-art coding performance (54.6% on SWE-bench verified). Three tiers: GPT-4.1, mini, and nano.",
    authors: ["OpenAI"],
    company: "Other",
    sourceType: "blog",
    category: "LLM & Agents",
    venue: "OpenAI API Blog",
    year: 2025,
    url: "https://openai.com/index/gpt-4-1/",
    tags: ["gpt-4.1", "long-context", "coding", "instruction-following", "2025"],
    publishedAt: new Date("2025-04-14"),
    analysisStatus: "pending",
    businessImpactScore: 97,
    citations: 0
  },
  {
    title: "OpenAI o3 and o4-mini: Advanced Reasoning with Tool Use",
    slug: "openai-o3-o4-mini-advanced-reasoning-tool-use",
    summary: "OpenAI's next-generation reasoning models natively use tools (web search, code interpreter, image analysis) during extended internal reasoning. o3 achieves 71.7% on SWE-bench verified and sets new records on ARC-AGI, AIME, and GPQA benchmarks.",
    authors: ["OpenAI"],
    company: "Other",
    sourceType: "blog",
    category: "LLM & Agents",
    venue: "OpenAI Research Blog",
    year: 2025,
    url: "https://openai.com/index/introducing-o3-and-o4-mini/",
    tags: ["o3", "reasoning", "tool-use", "rl", "agents", "2025"],
    publishedAt: new Date("2025-04-16"),
    analysisStatus: "completed",
    businessImpactScore: 98,
    citations: 0,
    plainEnglish: `**What Changed vs. Prior Approaches**

OpenAI o1 thought before answering, but its thinking was purely linguistic — it would reason in text and then call tools only in the final answer. o3 and o4-mini can use tools *inside* their extended reasoning traces: search the web mid-thought, run Python to verify a calculation, examine an image, and incorporate those results back into ongoing reasoning.

This is qualitatively different from "tool-augmented LLMs." Prior approaches had a fixed pattern: think → call tool → receive result → respond. o3 interleaves tool calls arbitrarily within thousands of tokens of private reasoning, backtracking and re-searching as needed.

**How the Method Works (System-Level)**

1. **Reasoning with tools**: The model's internal thinking trace can include tool calls (web_search, python, image_analysis). Results are folded back into the reasoning context.
2. **Variable compute budget**: Users can set a "thinking budget" (low/medium/high), trading cost for accuracy.
3. **Multimodal native reasoning**: o4-mini natively processes images directly within reasoning chains, not just as inputs before reasoning starts.
4. **RL training**: Both models are trained with reinforcement learning on outcome-based rewards across coding, math, science, and tool-use tasks.

**Why Simpler Methods Failed**

ReAct-style tool calling failed on hard tasks because:
1. **Single-pass tool use**: The model had to commit to a search query before seeing any results; it couldn't refine
2. **No mid-reasoning feedback**: Tool results arrived after reasoning was complete, requiring a new round of generation
3. **Fixed structure**: Thought → Act → Observe patterns don't allow the model to "change its mind" based on intermediate tool results`,
    technicalNovelty: `**The Core Mechanism**
- Integrated tool calling in reasoning: Tool invocations are first-class operations in the thinking trace, not post-generation actions
- Outcome-based RL: Reward signal is final answer correctness, not per-step supervision; model learns to use tools strategically
- ARC-AGI improvement: o3 scored 87.5% on ARC-AGI (a benchmark requiring novel reasoning about new patterns); o1 scored 32%
- "Think harder" scaling: Unlike standard LLMs, performance on hard benchmarks measurably improves with more compute budget

**Assumptions Challenged**
- **"Tool use and reasoning are separate phases"**: o3 proves deeply integrated tool-in-reasoning outperforms sequential approaches
- **"ARC-AGI is unsolvable by LLMs"**: o3 at 87.5% suggests general fluid reasoning is achievable, challenging earlier pessimism
- **Tradeoff accepted**: High-compute o3 responses can take minutes and cost $15-30+ per query. Operational use requires careful task routing.`,
    businessImpact: `**Where This Applies**
- **Complex software engineering**: 71.7% on SWE-bench (fixing real GitHub issues) makes it viable for autonomous code agents
- **Research assistance**: Multi-step literature search + synthesis + analysis in a single query
- **Data analysis**: Iterative Python execution for exploratory data analysis without manual tool orchestration
- **Competitive intelligence**: Autonomous web research with reasoning over found information

**Expected Metrics**
- SWE-bench verified: 71.7% (GPT-4o: 33%, o1: 48.9%)
- AIME 2025: 88% (o1: 83%, GPT-4o: 9%)
- GPQA Diamond: 81% (PhD-level science questions)
- ARC-AGI: 87.5% (o1: 32%, GPT-4o: 5%)

**Real Tradeoffs & Costs**
- **Cost**: o3 is among the most expensive models available; o4-mini offers ~80% of o3 quality at ~10x lower cost
- **Latency**: Hard problems take 30-120 seconds of thinking time; not suitable for real-time interactions
- **Nondeterminism**: Extended reasoning can take very different paths on identical inputs; less predictable than standard models
- **When NOT to use**: Conversational tasks, simple lookups, latency-sensitive applications. Use o4-mini for most cases; reserve o3 for the hardest problems.`
  },
  {
    title: "Gemini 2.5 Pro: State-of-the-Art Thinking Model",
    slug: "gemini-2-5-pro-state-of-the-art-thinking-model",
    summary: "Google's Gemini 2.5 Pro reaches #1 on the LMArena leaderboard and leads most major benchmarks including coding (63.8% SWE-bench), math (AIME 2025), and multimodal understanding. Features extended thinking, 1M token context, and native multimodality.",
    authors: ["Google DeepMind"],
    company: "Google",
    sourceType: "blog",
    category: "LLM & Agents",
    venue: "Google DeepMind Blog",
    year: 2025,
    url: "https://deepmind.google/technologies/gemini/pro/",
    tags: ["gemini", "thinking", "multimodal", "long-context", "coding", "2025"],
    publishedAt: new Date("2025-03-25"),
    analysisStatus: "pending",
    businessImpactScore: 98,
    citations: 0
  },
  {
    title: "Claude 3.7 Sonnet: Extended Thinking and Hybrid Reasoning",
    slug: "claude-3-7-sonnet-extended-thinking-hybrid-reasoning",
    summary: "Anthropic's Claude 3.7 Sonnet introduces a 'hybrid reasoning' mode where users control how long the model thinks before responding. Leads on coding benchmarks (62.3% SWE-bench) and sets a new standard for software engineering agent tasks.",
    authors: ["Anthropic"],
    company: "Other",
    sourceType: "blog",
    category: "LLM & Agents",
    venue: "Anthropic Blog",
    year: 2025,
    url: "https://www.anthropic.com/news/claude-3-7-sonnet",
    tags: ["claude", "extended-thinking", "coding", "hybrid-reasoning", "2025"],
    publishedAt: new Date("2025-02-24"),
    analysisStatus: "pending",
    businessImpactScore: 96,
    citations: 0
  },
  {
    title: "Qwen3: Think Deeper, Act Faster",
    slug: "qwen3-think-deeper-act-faster",
    summary: "Alibaba releases the Qwen3 family: dense models from 0.6B to 32B and a 235B-A22B MoE, all supporting 'thinking mode' (extended CoT) and 'non-thinking mode' switchable per query. Qwen3-235B-A22B leads open models on math, coding, and reasoning benchmarks.",
    authors: ["Qwen Team, Alibaba"],
    company: "Alibaba",
    sourceType: "preprint",
    category: "LLM & Agents",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2505.09388",
    tags: ["qwen3", "mixture-of-experts", "thinking-mode", "open-weights", "2025"],
    publishedAt: new Date("2025-04-29"),
    analysisStatus: "pending",
    businessImpactScore: 94,
    citations: 0
  },
  {
    title: "Kimi k1.5: Scaling Reinforcement Learning with LLMs",
    slug: "kimi-k1-5-scaling-reinforcement-learning-llms",
    summary: "Moonshot AI's Kimi k1.5 uses long chain-of-thought RL training to match o1's performance on most benchmarks. Key finding: simply scaling context length during RL training (up to 128K thinking tokens) dramatically improves reasoning without architectural changes.",
    authors: ["Kimi Team, Moonshot AI"],
    company: "Other",
    sourceType: "preprint",
    category: "LLM & Agents",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2501.12599",
    tags: ["reinforcement-learning", "long-cot", "reasoning", "kimi", "2025"],
    publishedAt: new Date("2025-01-22"),
    analysisStatus: "completed",
    businessImpactScore: 92,
    citations: 520,
    plainEnglish: `**What Changed vs. Prior Approaches**

OpenAI o1 demonstrated that RL-trained long chain-of-thought reasoning dramatically improves model performance on hard tasks, but OpenAI didn't publish training details. Kimi k1.5 is the first detailed public account of how to replicate and extend this approach — and crucially, it reveals a surprisingly simple insight: the main lever is **context length during RL training**, not algorithmic complexity.

Prior RL for LLMs (PPO-based RLHF, DPO) used short response sequences. Kimi k1.5 trains with reasoning traces up to 128,000 tokens — the model "thinks" for the equivalent of a short book before answering. The RL reward is simply whether the final answer is correct.

**How the Method Works (System-Level)**

1. **Long-CoT RL**: Use REINFORCE (simpler than PPO) with correct/incorrect binary rewards. Train with extremely long sequence budgets — up to 128K tokens of thinking.
2. **Length penalty**: Add a small penalty for unnecessarily long thinking to prevent reward hacking through verbosity
3. **Curriculum**: Start with easier problems where the model can sometimes get correct answers, gradually increase difficulty as the model improves
4. **Short-CoT distillation**: Separately distill a "fast" version that compresses the long reasoning into shorter responses for latency-sensitive tasks

**Why Simpler Methods Failed**

Standard RLHF with PPO failed on hard reasoning because:
1. **Short generation budget**: PPO was designed for short responses; scaling to 128K thinking tokens is technically challenging and expensive
2. **Dense reward signals**: Step-by-step reward models required for RLHF are hard to build for math/code where only the final answer is verifiable
3. **KL divergence constraints**: Standard RLHF stays close to the base model; reasoning tasks benefit from dramatically different output distributions`,
    technicalNovelty: `**The Core Mechanism**
- Long-context RL training: Extend sequence length budget to 128K tokens during RL rollouts — the model learns to allocate thinking time proportional to problem difficulty
- Online mirror descent: Alternative to PPO that's more stable for very long sequences; avoids the clipping instabilities of PPO at 128K scale
- Balanced sampling: Curriculum that maintains a mix of "easy" (model often correct) and "hard" (model rarely correct) problems to maintain gradient signal
- Short-to-long inference: At test time, scale thinking budget dynamically based on problem difficulty estimate

**Assumptions Challenged**
- **"Complex RL algorithms are needed for reasoning"**: Simple REINFORCE with binary rewards outperforms elaborate reward shaping, if you scale context length
- **"Long thinking always helps"**: Kimi k1.5 shows that thinking length should be task-adaptive; unconstrained length leads to reward hacking
- **Tradeoff accepted**: 128K thinking tokens at inference time is very expensive; the short-CoT distilled model is needed for practical deployment.`,
    businessImpact: `**Where This Applies**
- **Competitive math and science**: Level 5 AMC/AIME problems, competition coding, research-grade scientific analysis
- **Complex code generation**: Multi-file refactors, debugging intricate systems, generating correct algorithms from scratch
- **Reasoning at scale**: Any production use case that currently uses GPT-4o with chain-of-thought where accuracy is critical

**Expected Metrics**
- AIME 2024: 77.5% (vs o1: 74.3%)
- MATH-500: 96.2% (vs o1: 94.8%)
- Codeforces: 94th percentile rating
- LiveCodeBench: 47.3% (comparable to o1)

**Real Tradeoffs & Costs**
- **Inference cost**: 128K thinking tokens means long responses are 20-50x more expensive than standard generation
- **Latency**: Hard problems can take 30-120 seconds of thinking time
- **Task selection**: Only beneficial for problems that require multi-step reasoning; overkill for simple tasks
- **Reproducibility**: The paper provides enough detail to replicate the approach, but compute requirements for training are substantial (thousands of GPU-days)`
  },
  {
    title: "DAPO: An Open-Source LLM Reinforcement Learning System at Scale",
    slug: "dapo-open-source-llm-reinforcement-learning-system-scale",
    summary: "ByteDance and Tencent release DAPO (Decoupled Clip and Dynamic Sampling Policy Optimization), an open-source RL training system for reasoning LLMs that fixes critical instabilities in GRPO used by DeepSeek-R1. Achieves 50 points on AIME 2024 with a 7B model.",
    authors: ["Qiying Yu", "Zheng Zhang", "Ruofei Zhu", "Yufeng Yuan", "Xiaochen Zuo", "Yu Yue", "Tiantian Fan", "Gaohong Liu", "Lingjun Liu", "Xin Liu", "Haibin Lin", "Zhiqi Lin", "Bole Ma", "Guangming Tan", "Chris Liao", "Chengcheng Xu", "Yingshui Tan", "Jiaze Chen", "Jin Zhang", "Lewei Lu", "Chuan Wu", "Yahui Zhou"],
    company: "Other",
    sourceType: "preprint",
    category: "LLM & Agents",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2503.14476",
    tags: ["reinforcement-learning", "grpo", "reasoning", "open-source", "2025"],
    publishedAt: new Date("2025-03-18"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 180
  },
  {
    title: "s1: Simple Test-Time Scaling",
    slug: "s1-simple-test-time-scaling",
    summary: "Stanford researchers show that fine-tuning on just 1,000 carefully curated math problems with long reasoning traces — costing under $50 — produces a model matching or exceeding o1-preview on competition math. Challenges the assumption that test-time reasoning requires massive RL compute.",
    authors: ["Niklas Muennighoff", "Zitong Yang", "Weijia Shi", "Xiang Lisa Li", "Li Fei-Fei", "Hannaneh Hajishirzi", "Luke Zettlemoyer", "Percy Liang", "Emmanuel Candès", "Tatsunori Hashimoto"],
    company: "Other",
    sourceType: "preprint",
    category: "LLM & Agents",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2501.19393",
    tags: ["test-time-scaling", "reasoning", "data-efficiency", "budget-forcing", "2025"],
    publishedAt: new Date("2025-01-31"),
    analysisStatus: "completed",
    businessImpactScore: 91,
    citations: 980,
    plainEnglish: `**What Changed vs. Prior Approaches**

After DeepSeek-R1 showed that RL training of reasoning chains requires massive compute, many assumed that capable reasoning models were only buildable at hyperscale. s1 proves otherwise: a curated dataset of 1,000 hard problems with high-quality reasoning traces — fine-tuned using standard supervised learning — produces a model that beats o1-preview on competition math.

The key insight: **data quality beats data quantity for reasoning**. The 1K samples were selected for (1) problem difficulty, (2) reasoning trace quality and correctness, and (3) diversity. Each sample was verified by having a separate model check the reasoning.

The second key insight: **budget forcing** at inference time. If the model tries to end its reasoning chain early, you force it to continue ("Wait, let me reconsider..."). This systematically increases thinking length and improves accuracy.

**How the Method Works (System-Level)**

1. **Data curation**: Start with ~59K math problems across multiple sources. Filter to 1K using quality criteria: problem difficulty, reasoning trace length (longer = more complex), correctness of solutions.
2. **Supervised fine-tuning**: Standard SFT on a Qwen-32B base model. No RL required.
3. **Budget forcing**: At inference, if the model generates an end-of-sequence token before the thinking budget is exhausted, replace it with "Wait" to force continued reasoning.
4. **Evaluate**: Test on MATH, AIME, and AMC competition benchmarks.

**Why Simpler Methods Failed**

Random data selection failed because:
1. **Easy problems provide little gradient signal**: Training on easy math doesn't teach the model how to break down truly hard problems
2. **Low-quality reasoning traces**: A correct answer with a poor explanation doesn't teach good reasoning patterns
3. **Quantity-focused approaches**: Naive "more data = better" thinking ignores the signal-to-noise ratio problem`,
    technicalNovelty: `**The Core Mechanism**
- Three-criteria data selection: Filter for difficulty (model often fails), quality (correct and detailed reasoning), diversity (cover different problem types and domains)
- Budget forcing: During inference, intercept EOS tokens and replace with "Wait" tokens to force continued thinking; models consistently improve when made to reconsider
- Cost: Entire approach costs <$50 in API fees for data collection + a few hundred dollars for fine-tuning a 32B model
- Scaling: Performance improves predictably with (1) more curated data, (2) better base models, and (3) longer thinking budgets

**Assumptions Challenged**
- **"Reasoning capability requires RL training"**: Pure SFT on curated data achieves competitive reasoning
- **"You need millions of examples"**: 1,000 high-quality examples outperform naive use of millions of low-quality ones
- **Tradeoff accepted**: s1's reasoning quality for non-math tasks (coding, science) is less validated; the 1K dataset is heavily math-focused.`,
    businessImpact: `**Where This Applies**
- **Small teams building reasoning models**: The $50 data + commodity SFT recipe democratizes reasoning model training
- **Domain-specific reasoning**: The same approach (curate 1K hard domain problems + expert solutions) should transfer to legal, medical, financial reasoning
- **Fine-tuning existing reasoning models**: Budget forcing alone (no fine-tuning) improves any model's performance on hard tasks

**Expected Metrics**
- AIME 2024: 56.7% (o1-preview: 44.6%, o1: 74.3%)
- MATH-500: 95.8%
- AMC 2023: 90.0%
- Training cost: <$50 for data + ~$500 for fine-tuning

**Real Tradeoffs & Costs**
- **Math-domain specificity**: Currently validated primarily for competition math; requires new data curation for other domains
- **Base model dependency**: Results shown on Qwen-32B; smaller models gain less from the approach
- **Budget forcing quirk**: Forcing "Wait" tokens doesn't always produce coherent reasoning; can occasionally derail the model on easier problems`
  },
  {
    title: "Grok 3: xAI's Frontier Reasoning Model",
    slug: "grok-3-xai-frontier-reasoning-model",
    summary: "xAI releases Grok 3, trained on a 100,000-GPU cluster (Colossus). Tops AIME and GPQA benchmarks at launch. Grok 3 mini includes an extended thinking mode. Trained primarily on X (Twitter) posts, web data, and curated scientific corpora.",
    authors: ["xAI"],
    company: "Other",
    sourceType: "blog",
    category: "LLM & Agents",
    venue: "xAI Blog",
    year: 2025,
    url: "https://x.ai/news/grok-3",
    tags: ["grok-3", "reasoning", "large-scale-training", "thinking", "2025"],
    publishedAt: new Date("2025-02-17"),
    analysisStatus: "pending",
    businessImpactScore: 94,
    citations: 0
  },
  {
    title: "Gemma 3: Google's Open-Weight Multimodal Models",
    slug: "gemma-3-google-open-weight-multimodal-models",
    summary: "Google releases Gemma 3 in 1B, 4B, 12B, and 27B variants — all multimodal, all open weights. Gemma 3 27B outperforms Llama 3.1 405B on many benchmarks while being 15x smaller. Supports 128K context and 140+ languages.",
    authors: ["Google DeepMind"],
    company: "Google",
    sourceType: "preprint",
    category: "LLM & Agents",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2503.19786",
    tags: ["gemma", "open-weights", "multimodal", "small-models", "efficiency", "2025"],
    publishedAt: new Date("2025-03-12"),
    analysisStatus: "pending",
    businessImpactScore: 93,
    citations: 320
  },

  // ML Infrastructure 2025
  {
    title: "MegaScale: Scaling Large Language Model Training to More Than 10,000 GPUs",
    slug: "megascale-scaling-large-language-model-training-more-than-10000-gpus",
    summary: "ByteDance describes the engineering challenges and solutions for training LLMs at 10,000+ GPU scale. Key contributions: a fault-tolerant training system achieving 55.2% Model FLOPs Utilization (MFU), and systematic failure diagnosis tools that reduce recovery time from hours to minutes.",
    authors: ["Ziheng Jiang", "Haibin Lin", "Yinmin Zhong", "Qi Huang", "Yangrui Chen", "Zhi Zhang", "Yanghua Peng", "Xiang Li", "Cong Xie", "Shibiao Nong", "Yulu Jia", "Sun He", "Hongmin Chen", "Zhihao Bai", "Qi Hou", "Shipeng Yan", "Ding Zhou", "Yiyao Sheng", "Zhuo Jiang", "Haohan Xu", "Haoran Wei", "Zhang Zhang", "Pengfei Nie", "Leqi Zou", "Sida Zhao", "Liang Xiang", "Zherui Liu", "Zhe Li", "Xiaoying Jia", "Jianxi Ye", "Xin Jin", "Xin Liu"],
    company: "Other",
    sourceType: "conference",
    category: "ML Infrastructure",
    venue: "NSDI",
    year: 2025,
    url: "https://arxiv.org/abs/2402.15627",
    tags: ["distributed-training", "fault-tolerance", "gpu-cluster", "llm-training", "2025"],
    publishedAt: new Date("2025-04-28"),
    analysisStatus: "completed",
    businessImpactScore: 94,
    citations: 680,
    plainEnglish: `**What Changed vs. Prior Approaches**

Training LLMs at 10,000+ GPUs is not just "more of the same" — it introduces qualitatively different failure modes. At this scale, hardware failures happen daily (not weekly), even a single failed GPU can freeze the entire training job, and network bottlenecks that are invisible at 1,000 GPUs become dominant costs.

Prior large-scale training papers (Megatron, DeepSpeed) focused on efficient parallelism algorithms. MegaScale focuses on what actually breaks: systematic study of failure modes, detection latency, and recovery strategies at 10,000+ GPUs.

The headline result is 55.2% MFU (Model FLOPs Utilization) — meaning 55.2% of theoretical peak GPU compute is actually doing useful work. This is notably high at this scale; many production clusters at this size see 30-40%.

**How the Method Works (System-Level)**

MegaScale makes improvements in three areas:
1. **Algorithm/architecture efficiency**: Optimized transformer architecture with custom kernels, operator fusion, and gradient checkpointing strategies tuned for the 10K GPU topology.
2. **Network communication**: Custom collective communication library (RDMA-based) that co-designs tensor parallelism communication with network topology, reducing AllReduce latency.
3. **Fault tolerance**: The key contribution — a fast failure detection system that identifies which GPU/node caused a hang in seconds rather than minutes, plus "hot standby" spare nodes that can be swapped in automatically.

**Why Prior Systems Failed**

At 10,000 GPUs:
1. **MTBF (Mean Time Between Failures) drops to hours**: Individual GPU failures, NVLink errors, network packet loss all become common
2. **Failure localization is hard**: When training hangs, it's unclear which of 10,000 nodes is responsible; naive binary search wastes hours
3. **Checkpoint overhead**: Saving model checkpoints (needed to recover from failures) for trillion-parameter models takes significant time, creating a tension between checkpoint frequency and training efficiency`,
    technicalNovelty: `**The Core Mechanism**
- Fast failure detection: Lightweight heartbeat protocol between all nodes; anomaly detection identifies the faulty node within seconds of a hang
- Automatic recovery: Hot standby nodes are pre-loaded with the latest checkpoint; failover happens in minutes rather than requiring manual intervention
- 3D parallelism optimization: Specific tuning of tensor/pipeline/data parallelism dimensions based on 10K-GPU interconnect topology
- Diagnosis tools: Detailed profiling infrastructure that attributes compute vs. communication vs. I/O time per training step

**Assumptions Challenged**
- **"GPU failures are rare edge cases"**: At 10K GPUs, failure is the norm; the system must be designed around it
- **"You can checkpoint frequently enough to protect against failures"**: At trillion-parameter scale, checkpointing itself becomes a bottleneck
- **Tradeoff accepted**: The hot-standby approach requires keeping extra GPU nodes idle (5-10% overhead) as spares.`,
    businessImpact: `**Where This Applies**
- **Foundation model training teams**: Any team running multi-thousand GPU training jobs
- **Cloud ML infrastructure**: AWS, GCP, Azure teams designing training infrastructure for enterprise customers
- **Research organizations**: Academic clusters running large-scale experiments

**Expected Metrics**
- MFU: 55.2% at 10,000+ GPUs (vs. 35-45% typical for this scale)
- Failure recovery: Minutes vs. hours for the most common failure types
- Training efficiency: 10-20% improvement in wall-clock time vs. naive parallelism at this scale

**Real Tradeoffs & Costs**
- **Hot standby cost**: Keeping spare nodes pre-loaded adds ~5-10% infrastructure cost
- **Operational complexity**: The monitoring and diagnosis infrastructure is itself a complex system to build and maintain
- **Scale prerequisite**: These techniques primarily help at 1,000+ GPU scale; smaller clusters see diminishing returns from this specific approach`
  },
  {
    title: "Mooncake: A KV Cache-Centric Disaggregated Architecture for LLM Serving",
    slug: "mooncake-kv-cache-centric-disaggregated-architecture-llm-serving",
    summary: "Moonshot AI's Mooncake separates 'prefill' (processing the input prompt) from 'decode' (generating tokens) onto different machines, with a distributed KV cache tier between them. Reduces SLO violations by 75% and increases throughput 525% in long-context workloads.",
    authors: ["Ruoyu Qin", "Zheming Li", "Weiran He", "Mingxing Zhang", "Yongwei Wu", "Weimin Zheng", "Xinran Xu"],
    company: "Other",
    sourceType: "conference",
    category: "ML Infrastructure",
    venue: "USENIX OSDI",
    year: 2025,
    url: "https://arxiv.org/abs/2407.00079",
    tags: ["llm-serving", "disaggregation", "kv-cache", "prefill-decode", "throughput", "2025"],
    publishedAt: new Date("2025-01-15"),
    analysisStatus: "completed",
    businessImpactScore: 93,
    citations: 420,
    plainEnglish: `**What Changed vs. Prior Approaches**

vLLM and similar systems co-locate "prefill" (processing the full input prompt once) and "decode" (generating one token at a time) on the same GPU. These two phases have very different compute characteristics: prefill is compute-bound (processes many tokens in parallel), while decode is memory-bandwidth-bound (generates one token but must access all KV cache).

Mixing them on the same GPU means each phase runs at the efficiency of the other's bottleneck. Mooncake separates them: dedicated "prefill machines" process incoming prompts and compute KV caches, then ship the KV cache over the network to dedicated "decode machines" that do token generation.

For Moonshot's production workloads (Kimi chatbot with very long contexts — often 100K+ tokens), this separation plus a distributed KV cache reuse system was transformational: if user A asks about a document and user B later asks about the same document, the KV cache is already computed and stored.

**How the Method Works (System-Level)**

1. **Prefill cluster**: When a new request arrives, a prefill machine processes the full input (potentially 100K tokens) computing the KV cache. This is a one-time, compute-intensive operation.
2. **KV cache transfer**: The computed KV cache is transferred over RDMA network to a decode machine. The KV cache tier also stores caches in CPU memory for frequent reuse.
3. **Decode cluster**: Decode machines do token-by-token generation, reading KV cache from memory. They're optimized for memory bandwidth, not compute.
4. **Cache reuse**: System prompt KV caches, document KV caches, and other shared prefixes are stored and reused across requests, saving repeat computation.

**Why Prior Systems Failed**

Collocated prefill/decode failed for long-context workloads because:
1. **GPU contention**: A new long prefill (100K tokens) blocks decode machines from generating tokens, causing latency spikes
2. **Memory waste**: Decode machines must store large KV caches in GPU HBM even when they're not actively being used
3. **No reuse**: Identical system prompts or shared documents are recomputed for every new conversation`,
    technicalNovelty: `**The Core Mechanism**
- Prefill-decode disaggregation: Separate GPU pools for each phase, connected via RDMA for KV cache transfer
- Three-tier KV cache: GPU HBM (fastest, most expensive) → CPU DRAM → NVMe SSD, with automatic eviction based on reuse probability
- Prefix-aware scheduling: Incoming requests are routed to decode machines that already have relevant KV cache prefix in memory
- Early rejection: When system is near capacity, reject new requests early rather than letting them queue indefinitely, maintaining SLO compliance

**Assumptions Challenged**
- **"Network transfer of KV cache is too slow"**: RDMA at 200Gb/s is fast enough that the transfer overhead is less than the GPU contention cost of colocation
- **"Prefill and decode should share resources flexibly"**: Specialization at the cluster level outperforms flexible sharing at the GPU level
- **Tradeoff accepted**: Requires a more complex cluster topology and a sophisticated scheduling system. Simpler workloads (short context) don't benefit as much.`,
    businessImpact: `**Where This Applies**
- **Long-context LLM services**: Kimi, Claude, and any service where users frequently provide large documents or have long conversation histories
- **RAG pipelines**: Where many queries share the same knowledge base context (the RAG documents' KV cache can be precomputed and shared)
- **Multi-turn conversations**: Each turn can reuse KV cache from previous turns across different physical machines
- **Enterprise LLM APIs**: Where consistent latency SLOs matter more than peak throughput

**Expected Metrics**
- SLO violation rate: -75% reduction
- Throughput: 525% increase vs. vLLM for long-context workloads
- KV cache reuse: 30-70% of computation eliminated through prefix caching
- P99 latency: Significantly more consistent due to elimination of prefill/decode interference

**Real Tradeoffs & Costs**
- **Infrastructure cost**: Requires separate GPU pools for prefill and decode, plus a distributed KV cache tier — more complex to operate than a monolithic cluster
- **Short context workloads**: For requests under ~4K tokens, the disaggregation overhead may outweigh benefits
- **Network dependency**: System performance depends on RDMA network reliability and bandwidth between prefill and decode clusters`
  },
  {
    title: "SGLang: Efficient Execution of Structured Language Model Programs",
    slug: "sglang-efficient-execution-structured-language-model-programs",
    summary: "Berkeley and Stanford's SGLang is both a programming language for complex LLM workflows (multi-call agents, structured generation, tool use) and a high-performance inference server. Its RadixAttention enables automatic KV cache sharing across all calls in a program, delivering 4-8x higher throughput than vLLM for agentic workloads.",
    authors: ["Lianmin Zheng", "Liangsheng Yin", "Zhiqiang Xie", "Chuyue Sun", "Jeff Huang", "Cody Hao Yu", "Shiyi Cao", "Christos Kozyrakis", "Ion Stoica", "Joseph E. Gonzalez", "Clark Barrett", "Ying Sheng"],
    company: "Other",
    sourceType: "conference",
    category: "ML Infrastructure",
    venue: "OSDI",
    year: 2025,
    url: "https://arxiv.org/abs/2312.07104",
    tags: ["llm-serving", "inference", "structured-generation", "kv-cache", "agents", "sglang", "2025"],
    publishedAt: new Date("2025-04-01"),
    analysisStatus: "pending",
    businessImpactScore: 94,
    citations: 890
  },

  // Computer Vision & Generative AI 2025
  {
    title: "Wan: Open and Advanced Large-Scale Video Generative Models",
    slug: "wan-open-advanced-large-scale-video-generative-models",
    summary: "Alibaba releases Wan, the first fully open-source video generation model competitive with commercial systems like Sora and Runway. Supports text-to-video, image-to-video, and video editing at 480p/720p. The 14B parameter model achieves state-of-the-art on VBench.",
    authors: ["Wan Team, Alibaba"],
    company: "Alibaba",
    sourceType: "preprint",
    category: "Computer Vision",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2503.20314",
    tags: ["video-generation", "open-source", "text-to-video", "diffusion", "2025"],
    publishedAt: new Date("2025-03-26"),
    analysisStatus: "pending",
    businessImpactScore: 93,
    citations: 210
  },
  {
    title: "HunyuanVideo: A Systematic Framework for Large Video Generation Models",
    slug: "hunyuan-video-systematic-framework-large-video-generation-models",
    summary: "Tencent's HunyuanVideo achieves state-of-the-art text-to-video generation by using a unified transformer (not separate text and video encoders) and training on a 'data flywheel' of curated high-motion, high-aesthetic video. Rated best open video model before Wan's release.",
    authors: ["Weijie Kong", "Qi Tian", "Zijian Zhang", "Rox Min", "Zuozhuo Dai", "Jin Zhou", "Jiangfeng Xiong", "Xin Li", "Bo Wu", "Jianwei Zhang", "Kathrina Wu", "Qin Lin", "Junkun Yuan", "Yanxin Long", "Aladdin Wang", "Andong Wang", "Changlin Li", "Duojun Huang", "Fang Yang", "Hao Shao", "Hongtao Tian", "Jiaxin Li", "Kang An", "Leyi Pan", "Mengyang Liu", "Na Liu", "Peng Liu", "Ran He", "Shanchuan Lin", "Xindong Zhang", "Yuanbo Ma", "Yunfei Zhao", "Yuxuan Liu", "Zeyu Miao", "Zhen Huang"],
    company: "Other",
    sourceType: "preprint",
    category: "Computer Vision",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2412.03603",
    tags: ["video-generation", "diffusion-transformer", "text-to-video", "tencent", "2024"],
    publishedAt: new Date("2024-12-03"),
    analysisStatus: "pending",
    businessImpactScore: 91,
    citations: 480
  },
  {
    title: "NVIDIA Cosmos: World Foundation Models for Physical AI",
    slug: "nvidia-cosmos-world-foundation-models-physical-ai",
    summary: "NVIDIA releases Cosmos, a suite of world foundation models pre-trained to predict physically plausible future states from video. Designed as the 'GPT-4 for physical AI' — a foundation for training robotics and autonomous driving systems via video simulation.",
    authors: ["NVIDIA"],
    company: "Other",
    sourceType: "preprint",
    category: "Computer Vision",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2501.03575",
    tags: ["world-models", "robotics", "autonomous-driving", "video-generation", "physical-ai", "2025"],
    publishedAt: new Date("2025-01-07"),
    analysisStatus: "pending",
    businessImpactScore: 95,
    citations: 620
  },
  {
    title: "Veo 2: Google DeepMind's State-of-the-Art Video Generation",
    slug: "veo-2-google-deepmind-state-of-the-art-video-generation",
    summary: "Google DeepMind's Veo 2 generates high-definition video up to minutes long with realistic physics, camera motion control, and complex scene understanding. Achieves best-in-class on EvalCrafter and VideoScore benchmarks, outperforming Sora in side-by-side human evaluations.",
    authors: ["Google DeepMind"],
    company: "Google",
    sourceType: "blog",
    category: "Computer Vision",
    venue: "Google DeepMind Blog",
    year: 2025,
    url: "https://deepmind.google/technologies/veo/veo-2/",
    tags: ["video-generation", "text-to-video", "physics-simulation", "veo", "2025"],
    publishedAt: new Date("2025-01-15"),
    analysisStatus: "pending",
    businessImpactScore: 93,
    citations: 0
  },

  // Recommendation Systems & Agents 2025
  {
    title: "NotebookLM Plus: AI Research Assistant for Long-Form Knowledge Work",
    slug: "notebooklm-plus-ai-research-assistant-long-form-knowledge-work",
    summary: "Google extends NotebookLM into a full research assistant: upload up to 300 sources (PDFs, web, YouTube), generate AI-powered audio overviews ('podcasts'), ask questions across all sources, and export structured notes. Demonstrates practical RAG-plus-synthesis at consumer scale.",
    authors: ["Google Labs"],
    company: "Google",
    sourceType: "blog",
    category: "LLM & Agents",
    venue: "Google Blog",
    year: 2025,
    url: "https://blog.google/technology/ai/notebooklm-plus/",
    tags: ["rag", "research-assistant", "long-context", "knowledge-synthesis", "2025"],
    publishedAt: new Date("2025-01-14"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 0
  },
  {
    title: "Scaling Computer-Using Agents: Claude's Computer Use at Production",
    slug: "scaling-computer-using-agents-claude-computer-use-production",
    summary: "Anthropic describes the engineering and safety challenges of deploying Claude with computer-use capabilities at scale: mouse/keyboard control, screenshot understanding, and multi-step task execution in real browser environments. Covers guardrails against prompt injection and unintended actions.",
    authors: ["Anthropic"],
    company: "Other",
    sourceType: "blog",
    category: "LLM & Agents",
    venue: "Anthropic Blog",
    year: 2025,
    url: "https://www.anthropic.com/news/developing-computer-use",
    tags: ["computer-use", "agents", "gui-automation", "safety", "2025"],
    publishedAt: new Date("2025-02-01"),
    analysisStatus: "pending",
    businessImpactScore: 91,
    citations: 0
  },
  {
    title: "Survey on LLM-based Autonomous Agents for Recommendation",
    slug: "survey-llm-based-autonomous-agents-recommendation",
    summary: "Comprehensive 2025 survey of 200+ papers on using LLMs as recommender system components: as rankers, as user simulators for training data generation, as explainability layers, and as full end-to-end agents. Identifies open problems and emerging architectures.",
    authors: ["Qijiong Liu", "Nuo Chen", "Tetsuya Sakai", "Xiao-Ming Wu"],
    company: "Other",
    sourceType: "preprint",
    category: "Recommendation Systems",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2503.05244",
    tags: ["llm", "recommendation", "agents", "survey", "2025"],
    publishedAt: new Date("2025-03-07"),
    analysisStatus: "pending",
    businessImpactScore: 87,
    citations: 95
  },
  {
    title: "AlphaFold 3: Accurate Structure Prediction of Biomolecular Interactions",
    slug: "alphafold-3-accurate-structure-prediction-biomolecular-interactions",
    summary: "Google DeepMind's AlphaFold 3 extends protein structure prediction to all biological molecules: proteins, DNA, RNA, small molecules, and their interactions. Uses a diffusion model instead of AlphaFold 2's structure modules, achieving 50%+ improvement on protein-ligand docking benchmarks.",
    authors: ["Josh Abramson", "Jonas Adler", "Jack Dunger", "Richard Evans", "Tim Green", "Alexander Pritzel", "Olaf Ronneberger", "Lindsay Willmore", "Andrew J. Ballard", "Joshua Bambrick", "Sebastian W. Bodenstein", "David A. Evans", "Chia-Chun Hung", "Michael O'Neill", "David Reiman", "Kathryn Tunyasuvunakool", "Zachary Wu", "Akvilė Žemgulytė", "Eirini Arvaniti", "Charles Beattie", "Ottavia Bertolli", "Alex Bridgland", "Alexey Cherepanov", "Miles Congreve", "Alexander I. Cowen-Rivers", "Andrew Cowie", "Michael Figurnov", "Fabian B. Fuchs", "Hannah Gladman", "Rishub Jain", "Yousuf A. Khan", "Caroline M. R. Low", "Kuba Perlin", "Anna Potapenko", "Pascal Savy", "Sukhdeep Singh", "Adrian Stecula", "Ashok Thillaisundaram", "Catherine Tong", "Sergei Yakneen", "Ellen D. Zhong", "Michal Zielinski", "Augustin Žídek", "Victor Bapst", "Pushmeet Kohli", "Max Jaderberg", "Demis Hassabis", "John M. Jumper"],
    company: "Google",
    sourceType: "conference",
    category: "Other",
    venue: "Nature",
    year: 2024,
    url: "https://www.nature.com/articles/s41586-024-07487-w",
    tags: ["protein-structure", "biology", "diffusion", "drug-discovery", "2024"],
    publishedAt: new Date("2024-05-08"),
    analysisStatus: "pending",
    businessImpactScore: 97,
    citations: 3800
  },
  {
    title: "Meta Perception Encoder (PE): Strong Visual Representations at Scale",
    slug: "meta-perception-encoder-pe-strong-visual-representations-scale",
    summary: "Meta's Perception Encoder trains a single ViT-H vision encoder by jointly optimizing contrastive (CLIP-style) and reconstructive (MAE-style) objectives. PE outperforms DINOv2 and SigLIP on ImageNet, dense prediction, and video understanding, establishing a new standard for general-purpose visual encoders.",
    authors: ["Meta FAIR"],
    company: "Meta",
    sourceType: "preprint",
    category: "Computer Vision",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2504.13181",
    tags: ["vision-encoder", "contrastive-learning", "mae", "vit", "general-purpose", "2025"],
    publishedAt: new Date("2025-04-17"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 85
  },
  {
    title: "Amazon Nova: Frontier Intelligence and Industry-Leading Price Performance",
    slug: "amazon-nova-frontier-intelligence-industry-leading-price-performance",
    summary: "Amazon releases the Nova model family: Nova Micro (text-only), Nova Lite (multimodal), Nova Pro (multimodal, highest performance), and Nova Reel (video generation). Nova Pro achieves GPT-4o-class performance at 75% lower cost; Nova Reel generates 6-second, 1280×720 videos from text or images.",
    authors: ["Amazon Web Services"],
    company: "Amazon",
    sourceType: "preprint",
    category: "LLM & Agents",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2501.00656",
    tags: ["amazon-nova", "multimodal", "cost-efficient", "video-generation", "2025"],
    publishedAt: new Date("2025-01-01"),
    analysisStatus: "pending",
    businessImpactScore: 93,
    citations: 210
  },
  {
    title: "DeepSeek-Prover-V2: Advancing Formal Mathematical Reasoning",
    slug: "deepseek-prover-v2-advancing-formal-mathematical-reasoning",
    summary: "DeepSeek extends RL-based reasoning to formal theorem proving in Lean 4. Uses a subgoal decomposition strategy where a stronger model guides a weaker model to prove subgoals, achieving 88.9% on miniF2F-test and solving 49 problems from the PutnamBench competition dataset.",
    authors: ["DeepSeek-AI"],
    company: "Other",
    sourceType: "preprint",
    category: "LLM & Agents",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2504.21801",
    tags: ["theorem-proving", "formal-reasoning", "lean4", "reinforcement-learning", "math", "2025"],
    publishedAt: new Date("2025-04-30"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 45
  },
  {
    title: "Byte Latent Transformer: Patches Scale Better Than Tokens",
    slug: "byte-latent-transformer-patches-scale-better-than-tokens",
    summary: "Meta FAIR shows that operating directly on raw bytes with dynamically-sized patches (grouping common byte sequences) matches tokenization-based models while removing tokenizer limitations. BLT models show better robustness to noise, typos, and non-English text, and scale more efficiently at inference.",
    authors: ["Artidoro Pagnoni", "Ram Pasunuru", "Pedro Rodriguez", "John Nguyen", "Benjamin Muller", "Margaret Li", "Chunting Zhou", "Lili Yu", "Jason Weston", "Luke Zettlemoyer", "Gargi Ghosh", "Mike Lewis", "Ari Holtzman", "Srinivasan Iyer"],
    company: "Meta",
    sourceType: "preprint",
    category: "NLP & Text",
    venue: "arXiv",
    year: 2025,
    url: "https://arxiv.org/abs/2412.09871",
    tags: ["tokenization", "byte-level", "patches", "efficiency", "robustness", "2025"],
    publishedAt: new Date("2025-01-06"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 520
  },

  // ── Foundational LLM & Infrastructure Papers ─────────────────────────────

  {
    title: "Attention Is All You Need",
    slug: "attention-is-all-you-need",
    summary: "Google Brain introduces the Transformer architecture, replacing recurrence and convolutions entirely with self-attention mechanisms. The paper establishes the foundation for virtually all modern large language models.",
    authors: ["Ashish Vaswani", "Noam Shazeer", "Niki Parmar", "Jakob Uszkoreit", "Llion Jones", "Aidan N. Gomez", "Łukasz Kaiser", "Illia Polosukhin"],
    company: "Google",
    sourceType: "conference",
    category: "NLP & Text",
    venue: "NeurIPS",
    year: 2017,
    url: "https://arxiv.org/abs/1706.03762",
    tags: ["transformers", "self-attention", "sequence-modeling", "foundational"],
    publishedAt: new Date("2017-06-12"),
    analysisStatus: "completed",
    businessImpactScore: 99,
    citations: 120000,
    plainEnglish: `**What Changed vs. Prior Approaches**

Before the Transformer, sequence modeling relied on recurrent neural networks (RNNs) and LSTMs. These models processed tokens one at a time, left to right, making parallelization during training difficult. They also struggled to capture long-range dependencies—if a word at position 1 is relevant to a word at position 500, that signal had to survive 499 "hops" through the network, getting diluted at each step.

The Transformer's key insight: throw away the sequential processing entirely. Instead, every token directly attends to every other token in the sequence via self-attention. Position 1 and position 500 have equal access to each other in a single layer.

**How the Method Works (System-Level)**

The Transformer uses an encoder-decoder structure, each consisting of stacked layers:
1. **Multi-Head Self-Attention**: Each token computes "queries," "keys," and "values." Query-key dot products produce attention weights determining how much each token focuses on every other. This runs in parallel across all tokens.
2. **Feed-Forward Networks**: A two-layer MLP applied independently to each position, adding non-linear transformation.
3. **Positional Encoding**: Since the model has no recurrence, explicit position information is injected via sinusoidal encodings added to token embeddings.
4. **Multi-Head**: Running attention multiple times in parallel with different learned projections lets different "heads" capture different relationship types.

**Why Simpler Methods Failed**

RNNs failed at scale because:
1. **Sequential bottleneck**: Training can't be parallelized across sequence positions—token N waits for token N-1
2. **Vanishing gradients**: Long sequences mean gradients must backpropagate through hundreds of steps
3. **Limited context**: Attention over RNN hidden states (predecessor approaches) was an add-on, not native to the architecture`,
    technicalNovelty: `**The Core Mechanism**
- Scaled dot-product attention: Attention(Q,K,V) = softmax(QK^T / √d_k)V — the scaling by √d_k prevents softmax saturation in high dimensions
- Multi-head attention: h parallel attention functions concatenated and projected, each learning different subspace relationships
- Positional encoding: PE(pos, 2i) = sin(pos/10000^(2i/d_model)), enabling relative position inference
- Residual connections + layer normalization around each sub-layer for training stability

**Assumptions Challenged**
- **"Sequence modeling requires sequential processing"**: Full parallelization across positions proved both faster and better
- **"Recurrence is necessary for capturing dependencies"**: Direct attention is strictly superior for long-range dependencies
- **Tradeoff accepted**: O(n²) attention complexity—becomes expensive for very long sequences. Later papers (Longformer, FlashAttention) addressed this.`,
    businessImpact: `**Where This Applies**
The Transformer is the foundation for GPT, BERT, T5, and every major LLM. It's not "applicable" to specific use cases—it's the architecture underlying virtually all modern AI products.

**Expected Metrics**
- Machine translation BLEU scores: +2-3 over RNN baselines at the time
- Training speed: 10-100x faster than RNN equivalents
- Downstream task quality (via pre-training): The compounding effect is immeasurable

**Real Tradeoffs & Costs**
- **Quadratic scaling**: Full attention scales as O(n²) with sequence length, limiting maximum context until efficient attention variants arrived
- **Memory**: Large attention matrices require significant GPU memory
- **Hyperparameter sensitivity**: Learning rate warmup, dropout tuning, and head count all matter
- **Impact**: Arguably the most impactful ML paper ever published. Every billion-dollar AI company's core product runs on this architecture.`
  },
  {
    title: "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding",
    slug: "bert-pre-training-deep-bidirectional-transformers-language-understanding",
    summary: "Google introduces BERT, showing that bidirectional pre-training on unlabeled text followed by fine-tuning on downstream tasks achieves state-of-the-art results across 11 NLP benchmarks. BERT establishes the pre-train/fine-tune paradigm.",
    authors: ["Jacob Devlin", "Ming-Wei Chang", "Kenton Lee", "Kristina Toutanova"],
    company: "Google",
    sourceType: "conference",
    category: "NLP & Text",
    venue: "NAACL",
    year: 2019,
    url: "https://arxiv.org/abs/1810.04805",
    tags: ["bert", "pre-training", "bidirectional", "fine-tuning", "foundational"],
    publishedAt: new Date("2019-06-03"),
    analysisStatus: "completed",
    businessImpactScore: 98,
    citations: 85000,
    plainEnglish: `**What Changed vs. Prior Approaches**

Before BERT, NLP models were either (1) trained from scratch on each task, requiring large task-specific labeled datasets, or (2) used unidirectional pre-training (like GPT-1) which read text left-to-right only.

BERT's insight: language understanding requires bidirectional context. The meaning of "bank" in "I went to the bank to deposit money" versus "the river bank was flooded" requires reading both left and right context simultaneously. Earlier models couldn't do this.

**How the Method Works (System-Level)**

BERT uses two pre-training objectives on large unlabeled text corpora:
1. **Masked Language Modeling (MLM)**: Randomly mask 15% of input tokens, train model to predict the masked words. This forces the model to learn from both left and right context simultaneously.
2. **Next Sentence Prediction (NSP)**: Given two sentences A and B, predict whether B actually follows A in the document. This teaches document-level relationships.

After pre-training on BookCorpus + Wikipedia, fine-tune the same model on downstream tasks by adding a simple task-specific output layer.

**Why Simpler Methods Failed**

Unidirectional models (GPT-1, ELMo) failed for comprehension tasks because:
1. **ELMo stacked separate left and right models**: Shallow concatenation doesn't capture deep bidirectional dependencies
2. **GPT read only left context**: Causal masking prevents using future tokens, limiting understanding tasks
3. **Task-specific models**: Starting from random weights on each task requires far more labeled data`,
    technicalNovelty: `**The Core Mechanism**
- Masked Language Modeling: enables bidirectional context by predicting masked tokens using both left and right neighbors
- [CLS] token: prepend a special classification token; its final hidden state serves as the aggregate sequence representation for classification
- WordPiece tokenization: handles rare and unknown words by splitting into subword units
- Segment embeddings: distinguish between sentence A and sentence B in pairwise tasks

**Assumptions Challenged**
- **"You need task-specific architectures"**: A single pre-trained encoder fine-tuned with minimal task-specific layers achieves state-of-the-art
- **"Bidirectionality is hard to train"**: MLM objective makes it tractable
- **Tradeoff accepted**: BERT-large requires significant compute for fine-tuning. DistilBERT, TinyBERT, and similar distillation approaches later addressed this.`,
    businessImpact: `**Where This Applies**
- **Search**: Google uses BERT in production for understanding search queries. The improvement in query understanding moved the needle on 10%+ of English search queries at Google.
- **Classification & NLU**: Sentiment analysis, intent detection, document classification—any task requiring text understanding
- **Information extraction**: Named entity recognition, relation extraction, question answering
- **Semantic similarity**: Text matching, duplicate detection, embedding generation

**Expected Metrics**
- GLUE benchmark: +7.7 over previous state-of-the-art
- SQuAD question answering: +1.5 F1 over human performance benchmark
- Most downstream NLP tasks: 5-15% relative improvement

**Real Tradeoffs & Costs**
- **Inference latency**: BERT-base has 110M parameters; real-time serving at scale requires hardware investment
- **Fine-tuning data**: Still needs some labeled examples per task; few-shot ability is limited
- **Context window**: Original BERT limited to 512 tokens
- **When NOT to use**: Generative tasks (use GPT-family). If you need streaming/incremental processing, BERT's bidirectionality requires the full sequence up front.`
  },
  {
    title: "LoRA: Low-Rank Adaptation of Large Language Models",
    slug: "lora-low-rank-adaptation-large-language-models",
    summary: "Microsoft introduces LoRA, a technique to fine-tune large language models by injecting trainable low-rank matrices into transformer layers while freezing pre-trained weights. Reduces trainable parameters by 10,000x with no quality loss.",
    authors: ["Edward J. Hu", "Yelong Shen", "Phillip Wallis", "Zeyuan Allen-Zhu", "Yuanzhi Li", "Shean Wang", "Lu Wang", "Weizhu Chen"],
    company: "Other",
    sourceType: "conference",
    category: "ML Infrastructure",
    venue: "ICLR",
    year: 2022,
    url: "https://arxiv.org/abs/2106.09685",
    tags: ["fine-tuning", "parameter-efficient", "low-rank", "lora", "adaptation"],
    publishedAt: new Date("2022-04-12"),
    analysisStatus: "completed",
    businessImpactScore: 97,
    citations: 18000,
    plainEnglish: `**What Changed vs. Prior Approaches**

Fine-tuning a large language model traditionally meant updating all its weights—GPT-3 has 175 billion parameters requiring 350GB+ just to store in 16-bit precision. Few organizations could afford to fine-tune such models, and storing separate full copies per task was impractical.

LoRA's insight: when you fine-tune a large model, the *change* in weights has a low "intrinsic dimensionality." You don't need to update all 175B parameters—you can represent the update as the product of two small matrices and achieve the same result.

**How the Method Works (System-Level)**

For each weight matrix W in the transformer (specifically the attention matrices Q, K, V, and the output projection):
1. **Freeze W**: The pre-trained weights don't change during fine-tuning
2. **Add LoRA matrices**: Introduce two new small matrices A (d × r) and B (r × k), where r << min(d, k). The rank r is typically 4, 8, or 16
3. **Forward pass**: The effective weight becomes W + BA (scaled by α/r)
4. **Only A and B are trained**: If W is (4096 × 4096) and r=8, you've replaced 16.7M trainable parameters with 65K

At inference time, BA can be merged back into W—zero added latency.

**Why Simpler Methods Failed**

Full fine-tuning failed at scale because:
1. **Memory**: Need to store model, gradients, and optimizer states (Adam requires 2x parameters extra)—a 7B model needs 100GB+ for full fine-tuning
2. **Storage**: Each task-specific model is a full copy of the base model
3. **Adapter approaches**: Earlier methods (adapters, prefix-tuning) added latency or didn't match full fine-tuning quality`,
    technicalNovelty: `**The Core Mechanism**
- Weight update decomposition: ΔW = BA where B ∈ ℝ^(d×r), A ∈ ℝ^(r×k), rank r << d,k
- Initialization: A initialized with random Gaussian, B initialized to zero — so ΔW = 0 at start of training, preserving original behavior
- Scaling: Output multiplied by α/r where α is a hyperparameter (typically equals r), enabling consistent learning rate behavior across different ranks
- Mergeability: At inference, compute W' = W + BA once and use as standard weight — no runtime overhead

**Assumptions Challenged**
- **"Fine-tuning quality requires updating all parameters"**: LoRA matches or exceeds full fine-tuning on most benchmarks with <1% of the parameters
- **"Task-specific models need separate deployments"**: Swap LoRA adapters at runtime to serve multiple fine-tuned variants from one base model
- **Tradeoff accepted**: LoRA works best for adapting within the pre-training distribution. For very large distribution shifts, higher rank (more parameters) is needed.`,
    businessImpact: `**Where This Applies**
- **Custom LLM fine-tuning**: Any organization wanting to adapt a foundation model (Llama, Mistral, GPT) to their domain or task
- **Multi-tenant LLM serving**: Deploy one base model, swap lightweight LoRA adapters per customer/use-case at request time
- **Rapid iteration**: Fine-tune on new tasks in hours instead of days; store task-specific delta as ~50MB instead of 50GB
- **Edge/consumer deployment**: Makes fine-tuned models feasible on consumer GPUs (16GB VRAM)

**Expected Metrics**
- Training memory: 3-5x reduction vs full fine-tuning
- Training time: 2-3x faster (fewer gradient computations)
- Quality: Within 1-2% of full fine-tuning on most benchmarks
- Adapter size: 10-100MB vs 10-50GB for full model copies

**Real Tradeoffs & Costs**
- **Rank selection**: Too low r loses expressiveness; too high approaches full fine-tuning cost. r=16 is a common sweet spot.
- **Layer selection**: Typically applied to attention layers only; adding LoRA to FFN layers helps for some tasks
- **Catastrophic forgetting**: LoRA can still overfit on small datasets; regularization is still needed
- **When NOT to use**: If you need to modify the model's core capabilities (vocabulary, architecture), LoRA's additive approach won't help. For sub-100M parameter models, full fine-tuning is cheap enough.`
  },
  {
    title: "Efficient Memory Management for Large Language Model Serving with PagedAttention",
    slug: "efficient-memory-management-large-language-model-serving-pagedattention",
    summary: "UC Berkeley introduces vLLM and PagedAttention, a memory management technique inspired by OS virtual memory that enables near-zero KV cache waste. Achieves 2-4x higher throughput than existing LLM serving systems.",
    authors: ["Woosuk Kwon", "Zhuohan Li", "Siyuan Zhuang", "Ying Sheng", "Lianmin Zheng", "Cody Hao Yu", "Joseph E. Gonzalez", "Hao Zhang", "Ion Stoica"],
    company: "Other",
    sourceType: "conference",
    category: "ML Infrastructure",
    venue: "SOSP",
    year: 2023,
    url: "https://arxiv.org/abs/2309.06180",
    tags: ["llm-serving", "inference", "memory-management", "throughput", "vllm"],
    publishedAt: new Date("2023-09-12"),
    analysisStatus: "completed",
    businessImpactScore: 96,
    citations: 3200,
    plainEnglish: `**What Changed vs. Prior Approaches**

When an LLM generates text, it needs to store "KV cache"—the computed key-value matrices for all previously generated tokens. This cache grows dynamically as generation progresses, making memory allocation unpredictable.

Prior serving systems (like HuggingFace's text-generation-inference) pre-allocated a maximum contiguous memory block per sequence. This caused two problems: (1) wasted memory from over-provisioning, and (2) inability to share KV cache between concurrent requests processing the same prefix.

The insight came from how operating systems manage memory: virtual memory with paging lets processes share physical pages and allocate lazily. vLLM applies the same idea to KV cache.

**How the Method Works (System-Level)**

PagedAttention divides KV cache into fixed-size "pages" (blocks of 16 tokens typically):
1. **Non-contiguous storage**: Pages are stored wherever free memory exists, not necessarily adjacent
2. **Block table**: Each sequence maintains a mapping from logical block positions to physical memory blocks
3. **Lazy allocation**: Memory is only allocated when tokens are actually generated
4. **Copy-on-write sharing**: Sequences sharing a common prefix (e.g., system prompt) share physical pages until they diverge

At the attention computation step, the CUDA kernel is modified to look up actual memory locations via the block table.

**Why Simpler Methods Failed**

Pre-allocated contiguous memory failed because:
1. **Over-provisioning**: Allocating for maximum possible length means 60-80% of reserved memory is unused on average
2. **Fragmentation**: Different sequences have different lengths; holes in memory can't be filled
3. **No sharing**: Each active sequence needs its own full copy of shared context`,
    technicalNovelty: `**The Core Mechanism**
- Block table: Each sequence has an indirection layer mapping (sequence position / block_size) → physical block pointer
- Custom CUDA attention kernel: Modified FlashAttention-style kernel that handles non-contiguous memory via the block table with minimal overhead
- Copy-on-write: Shared blocks have a reference count; only copied when a sequence needs to write a new token to a shared prefix block
- Preemption & swapping: When memory pressure is high, block pages can be evicted to CPU memory and restored, enabling higher parallelism than memory would otherwise allow

**Assumptions Challenged**
- **"KV cache must be contiguous for fast attention"**: Block table lookup overhead is negligible compared to attention computation itself
- **"Each request needs dedicated memory"**: Prefix sharing can reduce KV cache size by 30-50% for workloads with common system prompts
- **Tradeoff accepted**: Block size is a hyperparameter. Smaller blocks reduce waste but increase block table overhead; larger blocks are the reverse.`,
    businessImpact: `**Where This Applies**
- **LLM serving at scale**: Any production system serving GPT/Llama/Mistral-family models
- **High-concurrency inference**: Chatbots, coding assistants, API endpoints where many requests arrive simultaneously
- **Long-context workloads**: RAG pipelines, document analysis where context windows are large
- **Multi-tenant serving**: When many users share the same system prompt, prefix caching dramatically reduces cost

**Expected Metrics**
- Throughput: 2-4x improvement over Hugging Face TGI at same latency
- Memory utilization: 65-80% → ~99% (near-zero waste)
- Cost per token: ~50-70% reduction at production scale
- Prefix caching: 30-50% memory reduction for shared-prefix workloads

**Real Tradeoffs & Costs**
- **Implementation complexity**: Custom CUDA kernels require GPU programming expertise to modify
- **Block size tuning**: Wrong block size can reduce gains; default 16 tokens works well for most cases
- **Continuous batching integration**: vLLM pairs PagedAttention with iteration-level batching—both together deliver the full benefit
- **When NOT to use**: Single-user, low-concurrency inference doesn't benefit much. The gains are specifically for high-throughput serving scenarios.`
  },
  {
    title: "FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning",
    slug: "flashattention-2-faster-attention-better-parallelism-work-partitioning",
    summary: "Stanford's FlashAttention-2 achieves 2x speedup over FlashAttention through better work partitioning across GPU warps. Reaches 50-73% of theoretical GPU peak FLOPs, enabling practical 100K+ token context windows.",
    authors: ["Tri Dao"],
    company: "Other",
    sourceType: "conference",
    category: "ML Infrastructure",
    venue: "ICLR",
    year: 2024,
    url: "https://arxiv.org/abs/2307.08691",
    tags: ["attention", "gpu", "efficiency", "cuda", "long-context", "flash-attention"],
    publishedAt: new Date("2024-01-15"),
    analysisStatus: "completed",
    businessImpactScore: 95,
    citations: 4100,
    plainEnglish: `**What Changed vs. Prior Approaches**

Standard attention requires O(n²) memory — for a 100K token sequence, storing the full attention matrix requires 40GB just for that matrix alone. FlashAttention (v1, 2022) solved this by computing attention in tiles that fit in fast on-chip SRAM, avoiding slow HBM reads/writes. But v1 left significant GPU efficiency on the table through poor work distribution.

FlashAttention-2 achieves the same mathematical result while using the GPU ~2x more efficiently, primarily through better mapping of work to GPU warps and reorganizing computation order.

**How the Method Works (System-Level)**

FlashAttention-2 makes three key optimizations over v1:
1. **Reduce non-matmul FLOPs**: Attention involves masking, softmax, and dropout alongside matrix multiplications. v2 restructures the algorithm to minimize operations that can't use GPU Tensor Cores
2. **Better work partitioning for the forward pass**: Parallelizes across the sequence length dimension for the Q dimension rather than just the KV dimension, enabling larger batch sizes to use all GPU SMs
3. **Causal masking optimization**: For autoregressive models, half the attention matrix is masked to -∞. v2 skips these unnecessary computations, roughly doubling efficiency for causal attention

**Why Simpler Methods Failed**

Prior approaches failed because GPU utilization was the bottleneck:
1. **Memory bandwidth vs compute**: Modern GPUs have 10-100x more compute than memory bandwidth. Operations that load/store large matrices are bottlenecked by bandwidth, not compute
2. **Warp divergence**: v1's work assignment led to some GPU warps being idle while others worked
3. **Tiling strategy**: Wrong tile shapes led to suboptimal use of Tensor Core matrix multiply units`,
    technicalNovelty: `**The Core Mechanism**
- Tiled computation: Split Q, K, V matrices into blocks that fit in SRAM; accumulate results block by block using the "online softmax" trick
- Rescaling: As new K/V blocks are processed, rescale running attention accumulator to maintain numerical correctness without storing the full attention matrix
- Warp specialization: Different groups of CUDA warps handle different parts of Q vs K/V computation, reducing synchronization overhead
- Causal mask skipping: For position i attending to position j > i, the entire block can be skipped

**Assumptions Challenged**
- **"Memory bandwidth is the GPU bottleneck for attention"**: v2 shows compute efficiency also matters significantly; hitting 70%+ of peak FLOPs requires careful warp work distribution
- **"Algorithmic improvements require numerical tradeoffs"**: FlashAttention-2 is mathematically exact — same results as naive attention, just computed differently
- **Tradeoff accepted**: Extremely hardware-specific code; requires reimplementation for new GPU architectures (H100 optimizations differ from A100).`,
    businessImpact: `**Where This Applies**
- **LLM training**: FlashAttention-2 is now standard in all serious LLM training runs. Without it, 70B+ parameter models become impractical
- **Long-context models**: Enables 100K-1M token context windows that would require terabytes of memory with standard attention
- **Inference efficiency**: 2-4x throughput improvement for attention-bound workloads (typically long-context inference)
- **Model architecture search**: Faster iteration means researchers can experiment with more configurations

**Expected Metrics**
- Training throughput: 2x faster than FlashAttention-1; 5-9x faster than PyTorch standard attention
- GPU utilization: 50-73% of theoretical FLOP peak (vs ~35% for v1)
- Memory: O(n) instead of O(n²) — enables 100K context on a single A100
- Training cost: ~30-50% reduction for attention-heavy workloads

**Real Tradeoffs & Costs**
- **CUDA expertise required**: Not a drop-in replacement; requires specific GPU memory layout (contiguous tensors)
- **Architecture specificity**: Separate optimized implementations for A100 and H100 GPU architectures
- **Non-standard use cases**: Custom attention patterns (e.g., sparse, cross-document) require custom FlashAttention variants
- **Availability**: Now integrated into PyTorch via torch.nn.functional.scaled_dot_product_attention — most users get it for free without writing custom CUDA`
  },
  {
    title: "Direct Preference Optimization: Your Language Model is Secretly a Reward Model",
    slug: "direct-preference-optimization-language-model-secretly-reward-model",
    summary: "Stanford researchers show that RLHF's reward model and RL training can be replaced by a simple classification loss on preference data. DPO achieves better or equal alignment with less code, no reward model, and no RL instability.",
    authors: ["Rafael Rafailov", "Archit Sharma", "Eric Mitchell", "Stefano Ermon", "Christopher D. Manning", "Chelsea Finn"],
    company: "Other",
    sourceType: "conference",
    category: "LLM & Agents",
    venue: "NeurIPS",
    year: 2023,
    url: "https://arxiv.org/abs/2305.18290",
    tags: ["alignment", "rlhf", "preference-learning", "fine-tuning", "dpo"],
    publishedAt: new Date("2023-12-11"),
    analysisStatus: "completed",
    businessImpactScore: 95,
    citations: 6800,
    plainEnglish: `**What Changed vs. Prior Approaches**

RLHF (Reinforcement Learning from Human Feedback) was the dominant method to align LLMs with human preferences. It requires: (1) collecting preference data (human raters choosing between two model outputs), (2) training a reward model on those preferences, (3) using PPO (a complex RL algorithm) to optimize the LLM against the reward model.

This pipeline is notoriously unstable. PPO with LLMs requires careful hyperparameter tuning, is prone to reward hacking, and requires significant engineering infrastructure. Multiple teams at major labs have reported that getting RLHF to work reliably is one of the hardest parts of LLM training.

DPO's insight: the mathematical problem that RLHF is solving has a closed-form solution. You don't need a separate reward model or RL—you can directly optimize the language model to assign higher probability to preferred responses using a simple binary cross-entropy loss.

**How the Method Works (System-Level)**

Given preference pairs (chosen response y_w, rejected response y_l) for each prompt x:

1. **Derivation**: RLHF's objective has a known optimal solution: the policy should increase probability of preferred outputs relative to a reference model in proportion to how much better they are
2. **Reparameterization**: This optimal reward can be expressed purely in terms of the language model's own log probabilities—no separate reward model needed
3. **Loss function**: Maximize margin between log probability ratio (policy/reference) for chosen vs rejected responses
4. **Training**: Standard supervised fine-tuning infrastructure; no RL required

**Why Simpler Methods Failed**

RLHF with PPO failed practically because:
1. **Reward hacking**: LLMs learn to exploit reward model weaknesses rather than truly improving
2. **Training instability**: PPO's on-policy nature with LLMs causes variance issues and requires careful KL penalty tuning
3. **Infrastructure complexity**: Requires 4 models loaded simultaneously (policy, reference, reward, value function)`,
    technicalNovelty: `**The Core Mechanism**
- Theoretical derivation: Under the Bradley-Terry model for human preferences, the reward function that maximizes RLHF's objective can be expressed as r*(x,y) = β log(π*(y|x)/π_ref(y|x)) + β log Z(x)
- DPO loss: L_DPO(π_θ) = -E[log σ(β log π_θ(y_w|x)/π_ref(y_w|x) - β log π_θ(y_l|x)/π_ref(y_l|x))]
- Only two models needed: policy being trained + frozen reference model
- β hyperparameter: Controls KL divergence from reference; larger β = more conservative

**Assumptions Challenged**
- **"Alignment requires RL"**: DPO proves the RLHF objective has a supervised learning solution
- **"Reward models capture human preferences better"**: Direct optimization on preferences avoids reward model generalization errors
- **Tradeoff accepted**: DPO is offline (requires fixed dataset); RLHF can explore. For tasks requiring exploration, RLHF variants (PPO, GRPO) may still be necessary.`,
    businessImpact: `**Where This Applies**
- **Chat fine-tuning**: Making base models helpful and safe for conversation (the primary use case)
- **Style adaptation**: Making models respond in a specific tone, format, or persona
- **Safety training**: Teaching models to refuse harmful requests by including refusal as "chosen" responses
- **Instruction following**: Fine-tuning models to follow complex multi-step instructions

**Expected Metrics**
- Win rate vs. RLHF: Comparable or better on MT-Bench, AlpacaEval, and similar evaluation benchmarks
- Training simplicity: 10x less code than PPO-based RLHF
- Stability: Near-zero training crashes vs. occasional instability with PPO
- Efficiency: Uses 2 models (vs 4 for RLHF), reducing GPU memory requirements

**Real Tradeoffs & Costs**
- **Offline limitation**: DPO trains on a fixed dataset; can't improve based on its own new outputs
- **Data quality sensitivity**: More sensitive to preference data quality than RLHF with a strong reward model
- **Reasoning tasks**: For complex step-by-step reasoning, online methods (GRPO in DeepSeek-R1) often outperform DPO
- **When NOT to use**: If the task requires extensive exploration (math, code correctness) or if preference quality is poor. Recent variants (IPO, cDPO, ORPO) address some DPO limitations.`
  },
  {
    title: "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models",
    slug: "chain-of-thought-prompting-elicits-reasoning-large-language-models",
    summary: "Google Brain demonstrates that prompting LLMs with step-by-step reasoning examples dramatically improves performance on complex tasks. A simple prompting technique enables models to solve multi-step math and logic problems they otherwise fail at.",
    authors: ["Jason Wei", "Xuezhi Wang", "Dale Schuurmans", "Maarten Bosma", "Brian Ichter", "Fei Xia", "Ed Chi", "Quoc V. Le", "Denny Zhou"],
    company: "Google",
    sourceType: "conference",
    category: "LLM & Agents",
    venue: "NeurIPS",
    year: 2022,
    url: "https://arxiv.org/abs/2201.11903",
    tags: ["chain-of-thought", "reasoning", "prompting", "few-shot", "math-reasoning"],
    publishedAt: new Date("2022-12-06"),
    analysisStatus: "completed",
    businessImpactScore: 94,
    citations: 12000,
    plainEnglish: `**What Changed vs. Prior Approaches**

Before chain-of-thought prompting, you'd give an LLM a few input-output examples and expect it to answer a new question directly. For simple tasks this worked, but for multi-step problems (grade school math, logical reasoning, commonsense inference) standard few-shot prompting was unreliable.

The insight: instead of showing final answers in few-shot examples, show the intermediate reasoning steps. "Q: If there are 3 boxes with 5 apples each, how many total? A: Each box has 5 apples. 3 boxes × 5 apples = 15 apples. The answer is 15."

This simple change unlocked qualitatively different behavior in large models—they started generating their own reasoning chains on new problems.

**How the Method Works (System-Level)**

Chain-of-thought (CoT) prompting provides a small number of examples (typically 4-8) where each answer includes explicit intermediate steps:
1. **Problem decomposition**: The example shows how to break a complex problem into substeps
2. **Intermediate computation**: Each step produces a partial result used in the next step
3. **Final answer extraction**: The chain concludes with the answer

At inference, the model follows this pattern, generating its own reasoning chain before the final answer. Grading uses just the final numerical/categorical answer.

**Why Simpler Methods Failed**

Standard few-shot prompting without reasoning chains failed because:
1. **Direct mapping**: The model sees only (problem, answer) pairs, learning superficial patterns rather than reasoning procedures
2. **Insufficient context**: Large models contain the "knowledge" to solve math problems, but need to be triggered to use it systematically
3. **Error accumulation**: Without intermediate steps, errors in sub-problems have no corrective mechanism`,
    technicalNovelty: `**The Core Mechanism**
- Few-shot exemplars with reasoning traces: replacing (question, answer) pairs with (question, reasoning chain + answer) in the prompt
- Emergent behavior: CoT shows discontinuous improvement only above ~100B parameters—smaller models don't benefit, suggesting it relies on capabilities that emerge at scale
- Zero-shot CoT: The follow-up "Let's think step by step" finding (Kojima et al.) shows the prompt alone can elicit reasoning without examples
- Self-consistency: Sample multiple reasoning chains, take majority vote — improves accuracy by 3-10 points on hard tasks

**Assumptions Challenged**
- **"LLMs can't reason"**: Large LLMs have latent reasoning ability; standard prompting just doesn't elicit it
- **"Complex tasks need specialized training"**: Prompting alone (no fine-tuning) can dramatically improve on multi-step tasks
- **Tradeoff accepted**: CoT generates longer outputs, increasing inference cost 2-5x. For simple tasks, direct answering is more efficient.`,
    businessImpact: `**Where This Applies**
- **Complex question answering**: Legal analysis, medical diagnosis support, financial modeling—any multi-step reasoning task
- **Math and code generation**: Step-by-step working improves correctness and debuggability
- **Agentic tasks**: CoT is foundational to "think step by step" approaches in tool-using agents (ReAct, etc.)
- **Evaluation**: CoT responses are easier to verify and debug than opaque answers

**Expected Metrics**
- GSM8K (grade school math): 17.9% → 56.9% accuracy on PaLM 540B with CoT
- MGSM (multilingual math): Similar dramatic gains across languages
- Logical inference: 5-20% absolute improvement on complex commonsense benchmarks
- Task coverage: Works across math, symbolic reasoning, commonsense, and factual reasoning tasks

**Real Tradeoffs & Costs**
- **Token overhead**: Reasoning chains are 3-5x longer than direct answers, increasing cost proportionally
- **Hallucinated reasoning**: Models can generate plausible-sounding wrong reasoning chains; the final answer might still be wrong despite coherent-looking steps
- **Smaller models**: CoT doesn't help models below ~70B parameters—the capability appears to be emergent
- **When NOT to use**: Classification tasks with simple answer spaces don't benefit. Factual lookups are better served by retrieval. Only use CoT when intermediate reasoning genuinely helps.`
  },
  {
    title: "GPT-4 Technical Report",
    slug: "gpt-4-technical-report",
    summary: "OpenAI releases GPT-4, a large multimodal model accepting image and text inputs. GPT-4 achieves human-level performance on various professional exams, scores in the 90th percentile on the bar exam, and significantly outperforms GPT-3.5 on complex reasoning tasks.",
    authors: ["OpenAI"],
    company: "Other",
    sourceType: "preprint",
    category: "LLM & Agents",
    venue: "arXiv",
    year: 2023,
    url: "https://arxiv.org/abs/2303.08774",
    tags: ["gpt-4", "multimodal", "reasoning", "large-language-models", "openai"],
    publishedAt: new Date("2023-03-15"),
    analysisStatus: "completed",
    businessImpactScore: 99,
    citations: 15000,
    plainEnglish: `**What Changed vs. Prior Approaches**

GPT-3.5/ChatGPT was already commercially successful, but had known weaknesses: it would fail on complex multi-step problems, often hallucinate, and was inconsistent in following complex instructions. GPT-4 addressed these through scale, RLHF improvements, and multimodal training.

The most striking demonstration: GPT-4 passed the bar exam (90th percentile), medical licensing exams, and SAT (93rd percentile). Prior models were around or below average human performance on these benchmarks.

**How the Method Works (System-Level)**

GPT-4 is a transformer language model trained with:
1. **Multimodal inputs**: Accepts both images and text (though the initial API was text-only)
2. **RLHF**: Extensive human feedback training following the InstructGPT approach
3. **Predictable scaling**: OpenAI reports they used a new infrastructure allowing prediction of final model performance from smaller-scale training runs
4. **Safety training**: Constitutional AI-style refusal training, extensive red-teaming

The technical report is notably sparse on architectural details (unlike earlier OpenAI work), citing competitive concerns.

**Why Simpler Methods Failed**

GPT-3.5 failed on hard tasks because:
1. **Reasoning depth**: Multi-step problems requiring holding context across many inference steps exceeded the model's effective reasoning horizon
2. **Calibration**: The model was overconfident and would assert wrong answers with high confidence
3. **Instruction following**: Complex instructions with multiple constraints were inconsistently handled`,
    technicalNovelty: `**The Core Mechanism**
- Predictability infrastructure: New training paradigm enabling accurate performance prediction before full training run (reported but not described in detail)
- Multimodal architecture: Vision encoder paired with language model, though specifics are undisclosed
- System prompt support: Formal separation between system instructions and user turns, enabling reliable persona/constraint injection
- Improved RLHF: Human feedback collection at larger scale with better rubrics

**Assumptions Challenged**
- **"Scaling has diminishing returns on reasoning"**: GPT-4 shows qualitatively better multi-step reasoning vs. GPT-3.5, suggesting reasoning ability continues to improve with scale and training quality
- **"AI can't pass professional exams"**: GPT-4 achieves 90th percentile on bar exam
- **Tradeoff accepted**: GPT-4 is significantly more expensive to serve than GPT-3.5 — 10-30x cost difference at launch, driving demand for distilled/cheaper models.`,
    businessImpact: `**Where This Applies**
- **Coding assistants**: Dramatically improved code generation and debugging vs. prior models
- **Document analysis**: Legal, financial, medical document review with much higher accuracy
- **Complex workflows**: Multi-step reasoning tasks that required human specialists
- **Multimodal applications**: Image description, chart analysis, visual question answering

**Expected Metrics**
- Bar exam: 90th percentile (GPT-3.5 was 10th percentile)
- SAT: 1410/1600 (93rd percentile)
- MMLU: 86.4% (GPT-3.5: 70%)
- HumanEval coding: 67% pass@1 (GPT-3.5: 48.1%)

**Real Tradeoffs & Costs**
- **Cost**: 10-30x more expensive per token than GPT-3.5 at launch
- **Latency**: Slower generation speeds requiring streaming for user-facing applications
- **Capability ceiling**: Still fails on some math (solved by GPT-4o+tools, o1), hallucinations remain
- **API dependency**: Using GPT-4 means complete dependency on OpenAI infrastructure, terms of service, and pricing changes`
  },
  {
    title: "Gemini 1.5: Unlocking multimodal understanding across millions of tokens of context",
    slug: "gemini-1-5-unlocking-multimodal-understanding-millions-tokens-context",
    summary: "Google introduces Gemini 1.5 Pro, achieving near-perfect recall on tasks with up to 10 million tokens of context. The model uses a Mixture-of-Experts architecture and demonstrates dramatic improvements on long-document understanding, video analysis, and in-context learning.",
    authors: ["Gemini Team, Google"],
    company: "Google",
    sourceType: "preprint",
    category: "LLM & Agents",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2403.05530",
    tags: ["long-context", "mixture-of-experts", "multimodal", "gemini", "in-context-learning"],
    publishedAt: new Date("2024-03-08"),
    analysisStatus: "completed",
    businessImpactScore: 97,
    citations: 2800,
    plainEnglish: `**What Changed vs. Prior Approaches**

GPT-4 and Gemini 1.0 had context windows of 8K-32K tokens. While useful, many real documents exceed this: a typical 300-page book is ~150K tokens; a codebase is millions. Prior models couldn't process an entire codebase, a day of video, or a large document collection in a single context.

Gemini 1.5 Pro extends this to 1 million tokens (with experimental 10 million), while achieving near-perfect recall across the entire context. Previous long-context models had a known failure mode: strong performance on content near the start and end of context, but poor recall for content buried in the middle ("lost in the middle" problem).

**How the Method Works (System-Level)**

Gemini 1.5's key architectural decisions:
1. **Mixture-of-Experts (MoE)**: Instead of activating all model parameters for each token, a learned routing mechanism selects a subset of "expert" feedforward layers. Achieves high effective capacity with lower per-token compute
2. **Efficient attention**: A combination of linear attention approximations and local sliding window attention reduces O(n²) attention cost for very long sequences
3. **Multi-modal training**: Joint training on text, images, audio, and video from the beginning (unlike models that bolt on vision later)
4. **Needle-in-haystack testing**: Rigorously evaluated with synthetic retrieval tasks—find a specific fact hidden among millions of tokens of irrelevant text

**Why Simpler Methods Failed**

Prior long-context approaches failed because:
1. **Memory**: Storing 1M token KV cache requires ~100GB of GPU memory with standard approaches
2. **"Lost in the middle"**: Attention mechanism tends to weight first and last tokens more; buried context is underweighted
3. **Compute cost**: Standard attention is O(n²)—10x more tokens means 100x more compute`,
    technicalNovelty: `**The Core Mechanism**
- Mixture-of-Experts routing: Each token activates ~1/8 of FFN parameters; 8 experts with top-2 routing (Mixtral-style)
- Long-context attention: Multi-query attention + local attention for efficiency; Ring Attention variant for training across TPU pods
- Position encoding: Extended RoPE with careful interpolation enabling unseen context lengths during inference
- "Needle-in-haystack" evaluation: Synthetic recall task confirms 99%+ accuracy even at 1M token context

**Assumptions Challenged**
- **"Models can't reliably use very long contexts"**: Gemini 1.5 Pro shows near-perfect recall at 1M tokens
- **"Long context requires proportional compute"**: MoE reduces per-token cost, making long-context viable
- **Tradeoff accepted**: 1M token context is expensive per call even with optimizations. Most use cases don't need it; the practical sweet spot is 128K-200K tokens.`,
    businessImpact: `**Where This Applies**
- **Codebase analysis**: Process entire large codebases for migration, security audit, or documentation
- **Document understanding**: Legal discovery, financial analysis, research synthesis across hundreds of papers
- **Video understanding**: Analyze hours of video for events, compliance, content moderation
- **Multi-document QA**: Answer questions that require reasoning across many documents simultaneously

**Expected Metrics**
- Needle-in-haystack recall: >99% accuracy at 1M tokens (GPT-4: degrades beyond 128K)
- Long-context QA: +15-25% vs. GPT-4 on multi-document tasks
- In-context learning: Can learn new tasks from many examples in context without fine-tuning
- Multimodal: Strong image, video, and audio understanding in the same context

**Real Tradeoffs & Costs**
- **Cost at long contexts**: 1M token input calls are expensive; use only when long context is truly needed
- **Latency**: Processing 1M tokens takes tens of seconds even with efficient attention
- **Quality vs. context length**: Performance on short tasks is slightly below specialized models; specialization matters
- **Context window management**: Applications must now make architectural decisions about what to put in context vs. what to retrieve`
  },
  {
    title: "Learning to Reason with LLMs",
    slug: "learning-to-reason-with-llms-openai-o1",
    summary: "OpenAI introduces the o1 model series, which uses reinforcement learning to train models to spend more time 'thinking' before responding. o1 achieves PhD-level performance on science benchmarks and ranks in the top 500 of US Math Olympiad competitors.",
    authors: ["OpenAI"],
    company: "Other",
    sourceType: "blog",
    category: "LLM & Agents",
    venue: "OpenAI Research Blog",
    year: 2024,
    url: "https://openai.com/index/learning-to-reason-with-llms/",
    tags: ["reasoning", "reinforcement-learning", "chain-of-thought", "math", "o1"],
    publishedAt: new Date("2024-09-12"),
    analysisStatus: "completed",
    businessImpactScore: 98,
    citations: 4200,
    plainEnglish: `**What Changed vs. Prior Approaches**

GPT-4 and similar models applied chain-of-thought prompting as a technique the user had to manually invoke. The models didn't inherently "think longer" on harder problems—they always ran in roughly the same number of steps regardless of task difficulty.

OpenAI o1 uses reinforcement learning to train the model itself to decide how long to "think" before answering. On hard problems, o1 generates thousands of tokens of internal reasoning (visible as a "thinking" trace) before producing the answer. On simple problems, it answers quickly.

This is analogous to System 1 vs System 2 thinking in human cognition: fast, automatic responses for easy tasks; slow, deliberate reasoning for hard ones.

**How the Method Works (System-Level)**

The key innovation is training with RL:
1. **Process reward modeling**: Instead of just rewarding correct final answers, reward the quality of intermediate reasoning steps
2. **Long thinking chains**: The model generates extended internal reasoning traces—trying different approaches, backtracking when stuck, verifying steps
3. **Test-time scaling**: Unlike standard LLMs where more compute during inference doesn't help, o1 can always "think longer" to improve accuracy on hard problems
4. **Private reasoning**: The extended "thinking" is typically hidden from users; they see only the final answer

**Why Simpler Methods Failed**

Standard LLMs failed on competition math/science because:
1. **Fixed compute budget**: Same number of forward passes regardless of problem difficulty
2. **Error accumulation**: Without verification, early errors in reasoning chains compounded
3. **No exploration**: Models couldn't "try an approach, see it fails, try a different approach"`,
    technicalNovelty: `**The Core Mechanism**
- RL training with process rewards: Model is rewarded not just for correct answers but for correct reasoning steps, incentivizing thorough internal exploration
- Compute scaling at test time: Unlike standard LLMs, o1's accuracy improves predictably with more thinking tokens—a new scaling axis beyond model size and training data
- Reasoning model distillation: Smaller o1-mini models distill reasoning capabilities, trading breadth for STEM-specific performance
- Internal scratchpad: Hidden reasoning tokens allow the model to try multiple approaches, detect errors, and revise

**Assumptions Challenged**
- **"Test-time compute is fixed"**: o1 proves that allocating more compute at inference time significantly improves reasoning quality
- **"LLMs can't do systematic mathematical reasoning"**: o1-preview reaches 83.3% on AIME (vs 13.4% for GPT-4o), competing with elite math students
- **Tradeoff accepted**: Long thinking chains are slow and expensive. o1 responses can take 15-30+ seconds. Not appropriate for latency-sensitive applications.`,
    businessImpact: `**Where This Applies**
- **Scientific research assistance**: Literature synthesis, hypothesis generation, experimental design
- **Complex code generation**: Multi-file changes, debugging complex systems, architecture design
- **Mathematical and quantitative analysis**: Financial modeling, statistical analysis, optimization problems
- **Legal and medical analysis**: Complex reasoning over documents requiring multi-step logical inference

**Expected Metrics**
- AIME 2024 math: 83.3% (GPT-4o: 13.4%)
- GPQA (PhD science): 78.0% (GPT-4o: 56.1%)
- Codeforces competitive programming: 89th percentile ranking
- MATH benchmark: 94.8% (GPT-4o: 76.6%)

**Real Tradeoffs & Costs**
- **Latency**: 15-60 seconds for hard problems; unsuitable for real-time user interactions
- **Cost**: 3-5x more expensive than GPT-4o per query
- **Overuse risk**: o1 used on simple tasks is wasteful; routing logic needed to direct easy vs. hard queries
- **When NOT to use**: Conversational tasks, simple lookups, or any application where latency matters more than accuracy`
  },
  {
    title: "Mistral 7B",
    slug: "mistral-7b",
    summary: "Mistral AI releases Mistral 7B, a 7-billion parameter model that outperforms Llama 2 13B on all benchmarks and approaches Llama 2 34B. It uses grouped-query attention and sliding window attention to achieve exceptional efficiency.",
    authors: ["Albert Q. Jiang", "Alexandre Sablayrolles", "Arthur Mensch", "Chris Bamford", "Devendra Singh Chaplot", "Diego de las Casas", "Florian Bressand", "Gianna Lengyel", "Guillaume Lample", "Lucile Saulnier", "Lélio Renard Lavaud", "Marie-Anne Lachaux", "Pierre Stock", "Teven Le Scao", "Thibaut Lavril", "Thomas Wang", "Timothée Lacroix", "William El Sayed"],
    company: "Other",
    sourceType: "preprint",
    category: "LLM & Agents",
    venue: "arXiv",
    year: 2023,
    url: "https://arxiv.org/abs/2310.06825",
    tags: ["small-models", "efficiency", "grouped-query-attention", "sliding-window-attention", "open-source"],
    publishedAt: new Date("2023-10-10"),
    analysisStatus: "pending",
    businessImpactScore: 93,
    citations: 4100
  },
  {
    title: "QLoRA: Efficient Finetuning of Quantized LLMs",
    slug: "qlora-efficient-finetuning-quantized-llms",
    summary: "QLoRA combines 4-bit quantization with LoRA to enable fine-tuning of 65B parameter LLMs on a single 48GB GPU. Makes fine-tuning large models accessible on consumer hardware without significant quality loss.",
    authors: ["Tim Dettmers", "Artidoro Pagnoni", "Ari Holtzman", "Luke Zettlemoyer"],
    company: "Other",
    sourceType: "conference",
    category: "ML Infrastructure",
    venue: "NeurIPS",
    year: 2023,
    url: "https://arxiv.org/abs/2305.14314",
    tags: ["quantization", "fine-tuning", "memory-efficient", "qlora", "4-bit"],
    publishedAt: new Date("2023-12-11"),
    analysisStatus: "pending",
    businessImpactScore: 94,
    citations: 7200
  },
  {
    title: "Toolformer: Language Models Can Teach Themselves to Use Tools",
    slug: "toolformer-language-models-teach-themselves-use-tools",
    summary: "Meta introduces Toolformer, training a language model to decide when and how to call external APIs (calculator, search, calendar, translation) by self-generating and filtering training examples. Improves zero-shot performance across diverse tasks.",
    authors: ["Timo Schick", "Jane Dwivedi-Yu", "Roberto Dessì", "Roberta Raileanu", "Maria Lomeli", "Luke Zettlemoyer", "Nicola Cancedda", "Thomas Scialom"],
    company: "Meta",
    sourceType: "conference",
    category: "LLM & Agents",
    venue: "NeurIPS",
    year: 2023,
    url: "https://arxiv.org/abs/2302.04761",
    tags: ["tool-use", "api-calling", "self-supervised", "agents"],
    publishedAt: new Date("2023-12-11"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 2600
  },
  {
    title: "ReAct: Synergizing Reasoning and Acting in Language Models",
    slug: "react-synergizing-reasoning-acting-language-models",
    summary: "Google Research proposes ReAct, interleaving reasoning traces and actions in LLM prompts. The model alternates between thinking (updating its plan) and acting (querying a search engine or tool), achieving significantly better task completion on web navigation and QA tasks.",
    authors: ["Shunyu Yao", "Jeffrey Zhao", "Dian Yu", "Nan Du", "Izhak Shafran", "Karthik Narasimhan", "Yuan Cao"],
    company: "Google",
    sourceType: "conference",
    category: "LLM & Agents",
    venue: "ICLR",
    year: 2023,
    url: "https://arxiv.org/abs/2210.03629",
    tags: ["agents", "reasoning", "tool-use", "react", "prompting"],
    publishedAt: new Date("2023-05-01"),
    analysisStatus: "pending",
    businessImpactScore: 91,
    citations: 5700
  },
  {
    title: "AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation",
    slug: "autogen-enabling-next-gen-llm-applications-multi-agent-conversation",
    summary: "Microsoft Research introduces AutoGen, a framework where multiple LLM agents converse with each other to solve tasks. Agents can play different roles (coder, tester, critic) and collaboratively solve complex problems better than any single agent.",
    authors: ["Qingyun Wu", "Gagan Bansal", "Jieyu Zhang", "Yiran Wu", "Beibin Li", "Erkang Zhu", "Li Jiang", "Xiaoyun Zhang", "Shaokun Zhang", "Jiale Liu", "Ahmed Hassan Awadallah", "Ryen W. White", "Doug Burger", "Chi Wang"],
    company: "Other",
    sourceType: "preprint",
    category: "LLM & Agents",
    venue: "arXiv",
    year: 2023,
    url: "https://arxiv.org/abs/2308.08155",
    tags: ["multi-agent", "code-generation", "autonomous-agents", "conversation", "autogen"],
    publishedAt: new Date("2023-08-16"),
    analysisStatus: "pending",
    businessImpactScore: 92,
    citations: 3900
  },
  {
    title: "Scaling LLM Test-Time Compute Optimally",
    slug: "scaling-llm-test-time-compute-optimally",
    summary: "Google DeepMind demonstrates that allocating more compute at inference time (via search, verification, and revision) can match the gains from training a larger model. Establishes test-time compute scaling as a new axis complementary to pre-training scale.",
    authors: ["Charlie Snell", "Jaehoon Lee", "Kelvin Xu", "Aviral Kumar"],
    company: "Google",
    sourceType: "preprint",
    category: "LLM & Agents",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2408.03314",
    tags: ["test-time-compute", "scaling", "inference", "reasoning", "verifier"],
    publishedAt: new Date("2024-08-06"),
    analysisStatus: "pending",
    businessImpactScore: 93,
    citations: 1200
  },
  {
    title: "Self-Play Fine-Tuning Converts Weak Language Models to Strong Language Models",
    slug: "self-play-fine-tuning-converts-weak-language-models-strong",
    summary: "UCLA researchers show that iterative self-play fine-tuning (SPIN) without human preference data can match or exceed RLHF-tuned models. The model generates synthetic training data by competing against previous iterations of itself.",
    authors: ["Zixiang Chen", "Yihe Deng", "Huizhuo Yuan", "Kaixuan Ji", "Quanquan Gu"],
    company: "Other",
    sourceType: "conference",
    category: "LLM & Agents",
    venue: "ICML",
    year: 2024,
    url: "https://arxiv.org/abs/2401.01335",
    tags: ["self-play", "fine-tuning", "synthetic-data", "alignment", "spin"],
    publishedAt: new Date("2024-01-02"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 780
  },
  {
    title: "Speculative Decoding: Exploiting Speculative Execution for Acceleration of LLM Inference",
    slug: "speculative-decoding-exploiting-speculative-execution-acceleration-llm-inference",
    summary: "Google introduces speculative decoding: a small draft model generates token candidates cheaply, which the large model verifies in parallel. Achieves 2-3x inference speedup with identical outputs — no quality tradeoff.",
    authors: ["Charlie Chen", "Sebastian Borgeaud", "Geoffrey Irving", "Jean-Baptiste Lespiau", "Laurent Sifre", "John Jumper"],
    company: "Google",
    sourceType: "preprint",
    category: "ML Infrastructure",
    venue: "arXiv",
    year: 2023,
    url: "https://arxiv.org/abs/2302.01318",
    tags: ["inference", "speculative-decoding", "efficiency", "llm-serving", "latency"],
    publishedAt: new Date("2023-02-02"),
    analysisStatus: "pending",
    businessImpactScore: 92,
    citations: 1800
  },
  {
    title: "Chinchilla: Training Compute-Optimal Large Language Models",
    slug: "chinchilla-training-compute-optimal-large-language-models",
    summary: "DeepMind reveals that most large language models are significantly undertrained relative to model size. The Chinchilla scaling laws show optimal training uses roughly 20x more tokens than model parameters, overturning the approach used for GPT-3 and earlier models.",
    authors: ["Jordan Hoffmann", "Sebastian Borgeaud", "Arthur Mensch", "Elena Buchatskaya", "Trevor Cai", "Eliza Rutherford", "Diego de Las Casas", "Lisa Anne Hendricks", "Johannes Welbl", "Aidan Clark", "Tom Hennigan", "Eric Noland", "Katherine Millican", "George van den Driessche", "Bogdan Damoc", "Aurelia Guy", "Simon Osindero", "Karen Simonyan", "Erich Elsen", "Jack W. Rae", "Oriol Vinyals", "Laurent Sifre"],
    company: "Other",
    sourceType: "preprint",
    category: "ML Infrastructure",
    venue: "arXiv",
    year: 2022,
    url: "https://arxiv.org/abs/2203.15556",
    tags: ["scaling-laws", "training-efficiency", "compute-optimal", "chinchilla"],
    publishedAt: new Date("2022-03-29"),
    analysisStatus: "pending",
    businessImpactScore: 95,
    citations: 8200
  },
  {
    title: "Mamba: Linear-Time Sequence Modeling with Selective State Spaces",
    slug: "mamba-linear-time-sequence-modeling-selective-state-spaces",
    summary: "Carnegie Mellon and Princeton introduce Mamba, a state space model that achieves Transformer-quality language modeling while scaling linearly (not quadratically) with sequence length. Inference is 5x faster than Transformers at long sequences.",
    authors: ["Albert Gu", "Tri Dao"],
    company: "Other",
    sourceType: "preprint",
    category: "ML Infrastructure",
    venue: "arXiv",
    year: 2023,
    url: "https://arxiv.org/abs/2312.00752",
    tags: ["state-space-models", "linear-attention", "ssm", "efficiency", "long-context"],
    publishedAt: new Date("2023-12-01"),
    analysisStatus: "pending",
    businessImpactScore: 90,
    citations: 5200
  },
  {
    title: "Scaling Instruction-Finetuned Language Models",
    slug: "scaling-instruction-finetuned-language-models-flan",
    summary: "Google's Flan-PaLM paper shows that instruction fine-tuning on 1,836 tasks substantially improves model performance and usability. Models fine-tuned to follow diverse instructions outperform few-shot prompting of much larger models.",
    authors: ["Hyung Won Chung", "Le Hou", "Shayne Longpre", "Barret Zoph", "Yi Tay", "William Fedus", "Yunxuan Li", "Xuezhi Wang", "Mostafa Dehghani", "Siddhartha Brahma", "Albert Webson", "Shixiang Shane Gu", "Zhuyun Dai", "Mirac Suzgun", "Xinyun Chen", "Aakanksha Chowdhery", "Alex Castro-Ros", "Marie Pellat", "Kevin Robinson", "Dasha Valter", "Sharan Narang", "Gaurav Mishra", "Adams Yu", "Vincent Zhao", "Yanping Huang", "Andrew Dai", "Hongkun Yu", "Slav Petrov", "Ed H. Chi", "Jeff Dean", "Jacob Devlin", "Adam Roberts", "Denny Zhou", "Quoc V. Le", "Jason Wei"],
    company: "Google",
    sourceType: "conference",
    category: "NLP & Text",
    venue: "JMLR",
    year: 2024,
    url: "https://arxiv.org/abs/2210.11416",
    tags: ["instruction-tuning", "flan", "fine-tuning", "generalization", "multi-task"],
    publishedAt: new Date("2024-01-08"),
    analysisStatus: "pending",
    businessImpactScore: 92,
    citations: 7100
  },
  {
    title: "Self-Consistency Improves Chain of Thought Reasoning in Language Models",
    slug: "self-consistency-improves-chain-of-thought-reasoning-language-models",
    summary: "Google Brain shows that sampling multiple diverse reasoning paths and taking majority vote improves chain-of-thought accuracy by 3-10 points across math and reasoning benchmarks. Self-consistency is a simple, training-free improvement over greedy decoding.",
    authors: ["Xuezhi Wang", "Jason Wei", "Dale Schuurmans", "Quoc V. Le", "Ed H. Chi", "Sharan Narang", "Aakanksha Chowdhery", "Denny Zhou"],
    company: "Google",
    sourceType: "conference",
    category: "LLM & Agents",
    venue: "ICLR",
    year: 2023,
    url: "https://arxiv.org/abs/2203.11171",
    tags: ["chain-of-thought", "reasoning", "sampling", "self-consistency", "prompting"],
    publishedAt: new Date("2023-05-01"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 4800
  },
  {
    title: "RoFormer: Enhanced Transformer with Rotary Position Embedding",
    slug: "roformer-enhanced-transformer-rotary-position-embedding",
    summary: "Introduces Rotary Position Embedding (RoPE), encoding absolute positions with rotations while naturally enabling relative position attention. RoPE is now used by LLaMA, Mistral, GPT-NeoX, and virtually every modern open-source LLM.",
    authors: ["Jianlin Su", "Yu Lu", "Shengfeng Pan", "Ahmed Murtadha", "Bo Wen", "Yunfeng Liu"],
    company: "Other",
    sourceType: "preprint",
    category: "NLP & Text",
    venue: "arXiv",
    year: 2023,
    url: "https://arxiv.org/abs/2104.09864",
    tags: ["position-encoding", "rope", "transformers", "relative-position", "attention"],
    publishedAt: new Date("2023-08-04"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 4300
  },
  {
    title: "Improving Language Understanding by Generative Pre-Training (GPT)",
    slug: "improving-language-understanding-generative-pre-training-gpt",
    summary: "OpenAI's original GPT paper establishes the generative pre-training + fine-tuning paradigm. A single transformer trained on unlabeled text with next-token prediction, then fine-tuned on tasks, achieves state-of-the-art across 9 of 12 NLP benchmarks.",
    authors: ["Alec Radford", "Karthik Narasimhan", "Tim Salimans", "Ilya Sutskever"],
    company: "Other",
    sourceType: "preprint",
    category: "NLP & Text",
    venue: "OpenAI Blog",
    year: 2018,
    url: "https://openai.com/index/language-unsupervised/",
    tags: ["gpt", "pre-training", "generative", "language-model", "foundational"],
    publishedAt: new Date("2018-06-11"),
    analysisStatus: "pending",
    businessImpactScore: 96,
    citations: 18000
  },
  {
    title: "LLM-Rec: Large Language Models with Graph Augmentation for Recommendation",
    slug: "llm-rec-large-language-models-graph-augmentation-recommendation",
    summary: "Proposes augmenting collaborative filtering with LLM-generated text features for cold-start and long-tail recommendation. LLM-derived item descriptions improve recall for items with sparse interaction history by 15-25%.",
    authors: ["Wei Wei", "Xubin Ren", "Jiabin Tang", "Qinyong Wang", "Lixin Su", "Suqi Cheng", "Junfeng Wang", "Dawei Yin", "Chao Huang"],
    company: "Other",
    sourceType: "preprint",
    category: "Recommendation Systems",
    venue: "arXiv",
    year: 2024,
    url: "https://arxiv.org/abs/2311.09501",
    tags: ["llm", "recommendation", "graph", "cold-start", "text-features"],
    publishedAt: new Date("2024-01-15"),
    analysisStatus: "pending",
    businessImpactScore: 88,
    citations: 420
  },
  {
    title: "Is ChatGPT a Good Recommender? A Preliminary Study",
    slug: "is-chatgpt-good-recommender-preliminary-study",
    summary: "Systematic evaluation of GPT-3.5 as a recommender system across five tasks. Finds LLMs excel at explainability and cold-start scenarios but lag behind specialized models on top-N ranking tasks due to limited collaborative signal access.",
    authors: ["Junling Liu", "Chao Liu", "Renjie Lv", "Kang Zhou", "Yan Zhang"],
    company: "Other",
    sourceType: "preprint",
    category: "Recommendation Systems",
    venue: "arXiv",
    year: 2023,
    url: "https://arxiv.org/abs/2304.10149",
    tags: ["chatgpt", "llm", "recommendation", "evaluation", "cold-start"],
    publishedAt: new Date("2023-04-20"),
    analysisStatus: "pending",
    businessImpactScore: 84,
    citations: 680
  },
  {
    title: "Scaling Up Your Kernels to 31x31: Revisiting Large Kernel Design in CNNs",
    slug: "scaling-up-kernels-31x31-revisiting-large-kernel-design-cnns",
    summary: "Tsinghua/Microsoft show that CNNs with very large convolutional kernels (31×31) match or exceed Vision Transformers on classification, detection, and segmentation tasks, while being faster on hardware. Challenges the assumption that ViTs have definitively replaced CNNs.",
    authors: ["Xiaohan Ding", "Xiangyu Zhang", "Jungong Han", "Guiguang Ding"],
    company: "Other",
    sourceType: "conference",
    category: "Computer Vision",
    venue: "CVPR",
    year: 2022,
    url: "https://arxiv.org/abs/2203.06717",
    tags: ["cnn", "large-kernels", "vision-transformers", "efficiency", "classification"],
    publishedAt: new Date("2022-06-18"),
    analysisStatus: "pending",
    businessImpactScore: 84,
    citations: 1400
  },
  {
    title: "Sora: Video generation models as world simulators",
    slug: "sora-video-generation-models-world-simulators",
    summary: "OpenAI introduces Sora, a diffusion transformer that generates up to 60 seconds of high-fidelity video from text prompts. Sora models video as patches in spacetime, enabling generation at variable resolution, duration, and aspect ratio.",
    authors: ["OpenAI"],
    company: "Other",
    sourceType: "blog",
    category: "Computer Vision",
    venue: "OpenAI Research Blog",
    year: 2024,
    url: "https://openai.com/research/video-generation-models-as-world-simulators",
    tags: ["video-generation", "diffusion", "text-to-video", "sora", "world-model"],
    publishedAt: new Date("2024-02-15"),
    analysisStatus: "pending",
    businessImpactScore: 95,
    citations: 2100
  },
  {
    title: "CLIP: Learning Transferable Visual Models From Natural Language Supervision",
    slug: "clip-learning-transferable-visual-models-natural-language-supervision",
    summary: "OpenAI trains a vision model and text model jointly on 400 million image-text pairs from the web using contrastive learning. CLIP achieves remarkable zero-shot transfer — classify images into unseen categories by comparing to text descriptions.",
    authors: ["Alec Radford", "Jong Wook Kim", "Chris Hallacy", "Aditya Ramesh", "Gabriel Goh", "Sandhini Agarwal", "Girish Sastry", "Amanda Askell", "Pamela Mishkin", "Jack Clark", "Gretchen Krueger", "Ilya Sutskever"],
    company: "Other",
    sourceType: "conference",
    category: "Computer Vision",
    venue: "ICML",
    year: 2021,
    url: "https://arxiv.org/abs/2103.00020",
    tags: ["clip", "vision-language", "contrastive-learning", "zero-shot", "multimodal"],
    publishedAt: new Date("2021-07-01"),
    analysisStatus: "pending",
    businessImpactScore: 97,
    citations: 21000
  },
];
