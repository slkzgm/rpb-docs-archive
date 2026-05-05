import { useState } from "react";
import {
  Badge,
  StatCard,
  TableWrapper,
  Th,
  Td,
  Callout,
  SectionTitle,
  SubTitle,
  P,
  Code,
  Changelog,
} from "../components";

// Keep the draft content in place, but do not surface Player Skills for S5 unless plans change.
const SHOW_SEASON5_PLAYER_SKILLS = false;

const season5Sections = [
  { id: "s5-overview", title: "Overview", icon: "🍞" },
  { id: "s5-payouts", title: "Payouts & Score", icon: "🏆" },
  { id: "s5-combat", title: "Rugs, Parity & Caps", icon: "⚔️" },
  { id: "s5-calculator", title: "Score Calculator", icon: "🧮" },
  { id: "s5-governance", title: "Bakery Governance", icon: "🏠" },
  ...(SHOW_SEASON5_PLAYER_SKILLS
    ? [{ id: "s5-skills", title: "Player Skills", icon: "✨" }]
    : []),
  { id: "s5-upgrades", title: "Bakery Upgrades", icon: "⬆️" },
];

export const meta = {
  id: "season-5",
  number: 5,
  title: "Season 5",
  subtitle: SHOW_SEASON5_PLAYER_SKILLS
    ? "Score-weighted payouts, bakery governance, personal skills, and shared upgrades"
    : "Score-weighted payouts, bakery governance, and shared upgrades",
  status: "upcoming",
  sections: season5Sections,
};

const playerSkillsChangelogEntries = [
  {
    type: "added",
    description: "Players choose one personal skill after creating or joining a bakery from three random options",
  },
  {
    type: "added",
    description: "A new Skills store tab lets players buy and activate a specific skill from the full pool for a large cookie cost",
  },
  {
    type: "changed",
    description: "Only one personal skill can be active at a time; activating a new skill replaces the old one after confirmation",
  },
];

const changelog = [
  {
    type: "changed",
    description: "Season 5 returns to grouped bakeries as the core competitive format",
  },
  {
    type: "added",
    description: "Optional request-to-join flow with leader approval and optional password gating",
  },
  {
    type: "added",
    description: "Bakery roles let leaders delegate join-request management",
  },
  {
    type: "changed",
    description: "Bakery size cap increases to 50 members",
  },
  {
    type: "added",
    description: "Team formation opens before baking so bakeries can organize before scoring starts",
  },
  {
    type: "changed",
    description: "Once baking opens, bakeries can bake every 5 blocks",
  },
  ...(SHOW_SEASON5_PLAYER_SKILLS ? playerSkillsChangelogEntries : []),
  {
    type: "added",
    description: "Four shared bakery upgrades create bakery-wide progression and permanent seasonal effects",
  },
  {
    type: "changed",
    description: "Prize pool pays through a 100% score-weighted placement pool",
  },
  {
    type: "changed",
    description: "Season score remains cookie-based with later baking worth more than early baking",
  },
  {
    type: "changed",
    description: "Rug matchup, parity, and congestion systems carry forward as the core combat layer",
  },
];

const scoreScalerCurve = Array.from({ length: 8 }, (_, day) => ({
  x: day,
  y: (1 + day * 0.05) * 100,
}));

const scoreScalerMaxX = Math.max(...scoreScalerCurve.map((point) => point.x));
const scoreScalerMaxY = Math.max(...scoreScalerCurve.map((point) => point.y));
const scoreScalerXTicks = [...new Set(scoreScalerCurve.map((point) => point.x))];
const scoreScalerYTicks = [...new Set(scoreScalerCurve.map((point) => point.y))];

const scoreExamples = [
  { day: "Day 0", scaler: "1.00x", scorePerCookie: "1.00 score" },
  { day: "Day 1", scaler: "1.05x", scorePerCookie: "1.05 score" },
  { day: "Day 2", scaler: "1.10x", scorePerCookie: "1.10 score" },
  { day: "Day 3", scaler: "1.15x", scorePerCookie: "1.15 score" },
  { day: "Day 4", scaler: "1.20x", scorePerCookie: "1.20 score" },
  { day: "Day 5", scaler: "1.25x", scorePerCookie: "1.25 score" },
  { day: "Day 6", scaler: "1.30x", scorePerCookie: "1.30 score" },
  { day: "Day 7", scaler: "1.35x", scorePerCookie: "1.35 score" },
];

const matchupRows = [
  { lowerBound: 0, label: "<20%", multiplier: "2.00x", interpretation: "Very small bakery attacking far up" },
  { lowerBound: 20, label: "20%+", multiplier: "1.70x", interpretation: "Still punching up hard" },
  { lowerBound: 35, label: "35%+", multiplier: "1.40x", interpretation: "Meaningful underdog discount" },
  { lowerBound: 50, label: "50%+", multiplier: "1.15x", interpretation: "Moderate punch-up" },
  { lowerBound: 70, label: "70%+", multiplier: "1.00x", interpretation: "Parity starts" },
  { lowerBound: 130, label: "130%+", multiplier: "1.00x", interpretation: "Parity ends" },
  { lowerBound: 160, label: "160%+", multiplier: "1.20x", interpretation: "Bullying smaller targets starts costing more" },
  { lowerBound: 200, label: "200%+", multiplier: "1.60x", interpretation: "Clear overmatch" },
  { lowerBound: 300, label: "300%+", multiplier: "2.50x", interpretation: "Heavy favorite premium" },
  { lowerBound: 500, label: "500%+", multiplier: "4.00x", interpretation: "Extremely lopsided matchup" },
  { lowerBound: 800, label: "800%+", multiplier: "6.00x", interpretation: "Maximum bully premium" },
];

const parityRows = [
  { lowerBound: 0, label: "<20%", scaler: "40%", interpretation: "Weakest punch-up odds" },
  { lowerBound: 20, label: "20%+", scaler: "55%", interpretation: "Still discounted" },
  { lowerBound: 35, label: "35%+", scaler: "70%", interpretation: "Underdog gets more live" },
  { lowerBound: 50, label: "50%+", scaler: "85%", interpretation: "Near-parity odds" },
  { lowerBound: 70, label: "70%+", scaler: "95%", interpretation: "Almost full listed chance" },
  { lowerBound: 100, label: "100%+", scaler: "100%", interpretation: "Full listed rug chance" },
];

const matchupBreakpoints = matchupRows.map((row) => ({
  x: row.lowerBound,
  y: Number(row.multiplier.replace("x", "")),
}));

const parityBreakpoints = parityRows.map((row) => ({
  x: row.lowerBound,
  y: Number(row.scaler.replace("%", "")),
}));

const CONGESTION_WINDOW_SECONDS = 1800;
const CONGESTION_EXPONENT = 3;
const congestionCurve = Array.from({ length: 31 }, (_, minute) => {
  const seconds = minute * 60;
  const extraCostMultiplier =
    1 - (seconds / CONGESTION_WINDOW_SECONDS) ** CONGESTION_EXPONENT;
  return { x: minute, y: Math.max(0, extraCostMultiplier) * 100 };
});

const governanceFeatures = [
  {
    label: "Request to Join",
    detail:
      "The leader can require approval before new players enter, then adjust that setting later from bakery settings.",
    accent: "#35b0e4",
    background: "rgba(53,176,228,0.10)",
  },
  {
    label: "Optional Password",
    detail:
      "Passwords can still be used, but pairing them with request review helps if a password is shared too widely.",
    accent: "#e5719a",
    background: "rgba(229,113,154,0.10)",
  },
  {
    label: "Pending Queue",
    detail:
      "A dedicated UI shows pending join requests so authorized bakery staff can accept or deny them.",
    accent: "#DC8360",
    background: "rgba(220,131,96,0.12)",
  },
  {
    label: "Delegated Review",
    detail:
      "Bakery roles let leaders assign trusted members to help review pending requests without handing over full leadership.",
    accent: "#8b5cf6",
    background: "rgba(139,92,246,0.10)",
  },
];

const permissionRows = [
  {
    role: "Leader",
    joinFlow: "Enable or disable request-to-join at creation or later in settings",
    queue: "Accept or deny requests",
    security: "Manage password and bakery settings",
  },
  {
    role: "Manager",
    joinFlow: "No creation-time control",
    queue: "Accept or deny requests when designated by the leader",
    security: "No password ownership by default",
  },
  {
    role: "Member",
    joinFlow: "No management access",
    queue: "No queue access",
    security: "No governance permissions",
  },
];

const joinFlowSteps = [
  {
    step: "1",
    title: "Leader configures bakery access",
    detail:
      "Create the bakery with request-to-join enabled or switch it on later in bakery settings.",
  },
  {
    step: "2",
    title: "Player submits join request",
    detail:
      "Applicant requests entry and optionally provides the bakery password if one is required.",
  },
  {
    step: "3",
    title: "Leader or manager reviews queue",
    detail:
      "Pending requests appear in a dedicated approval surface visible to authorized bakery staff.",
  },
  {
    step: "4",
    title: "Request is accepted or denied",
    detail:
      "Approved players join immediately; denied players remain outside and can reapply later.",
  },
];

const skillLoopSteps = [
  {
    step: "1",
    title: "Create or join a bakery",
    detail:
      "Immediately after bakery entry, the player is shown three skills randomly selected from the available pool.",
  },
  {
    step: "2",
    title: "Choose one personal skill",
    detail:
      "The selected skill becomes that user's active personal advantage for the bakery.",
  },
  {
    step: "3",
    title: "Play with one active skill",
    detail:
      "Only one skill can be active at a time, so each user makes a meaningful tradeoff instead of stacking every perk.",
  },
  {
    step: "4",
    title: "Buy a specific skill later",
    detail:
      "A new Skills tab in the store lets late-game players spend a large number of cookies to pick from the full skill pool.",
  },
  {
    step: "5",
    title: "Confirm replacement",
    detail:
      "Activating a purchased skill asks the player to confirm that the previous active skill will be cleared.",
  },
];

const skillRuleRows = [
  {
    rule: "Initial roll",
    behavior: "Three random skills per user after creating or joining a bakery",
    reason: "Your first skill choice can immediately shape your bakery's mix of production, boosts, rugs, and defense",
  },
  {
    rule: "Active limit",
    behavior: "One active skill per player",
    reason: "You choose the advantage that matters most instead of stacking every perk",
  },
  {
    rule: "Store purchase",
    behavior: "Players can buy a specific skill from the full pool for a large cookie cost",
    reason: "Late-game players can grind toward the exact skill that best helps their bakery",
  },
  {
    rule: "Repeat purchase scaling",
    behavior: "Skill price can increase each time a player buys another skill",
    reason: "Swapping repeatedly becomes expensive, so each purchase matters",
  },
  {
    rule: "Replacement prompt",
    behavior: "Buying or activating a new skill clears the previous active skill after confirmation",
    reason: "You get a warning before losing your current active skill",
  },
];

const skillSummaryRows = [
  {
    name: "Sweeper",
    effect: "Free Cleanup Crew boost every X hours",
    category: "Defense",
  },
  {
    name: "Perfectionist",
    effect: "Bake at X times the regular rate",
    category: "Production",
  },
  {
    name: "Lucky",
    effect: "+X% chance of hitting a boost",
    category: "Boosts",
  },
  {
    name: "Evil",
    effect: "+X% chance of hitting a rug",
    category: "Rugs",
  },
  {
    name: "Trailblazer",
    effect: "Can activate 1 extra boost if the bakery is already at max boosts",
    category: "Boosts",
  },
  {
    name: "Booster",
    effect: "Boosts cost X% less",
    category: "Boosts",
  },
  {
    name: "Saboteur",
    effect: "Rugs cost X% less",
    category: "Rugs",
  },
  {
    name: "Guardian",
    effect: "Rugs against the bakery last X% less time",
    category: "Defense",
  },
];

const sizeScalingRows = [
  {
    members: "1-10 committed members",
    multiplier: "1.75x",
    cookieCap: "max(10%, 1 / committed members)",
    bonus: "+0",
  },
  {
    members: "11-25 committed members",
    multiplier: "4.00x",
    cookieCap: "7.5% of cookie goal",
    bonus: "+2",
  },
  {
    members: "26-50 committed members",
    multiplier: "7.00x",
    cookieCap: "5% of cookie goal",
    bonus: "+4",
  },
];

const unlockOrderRows = [
  { order: "1st unlocked upgrade", multiplier: "1.00x" },
  { order: "2nd unlocked upgrade", multiplier: "1.20x" },
  { order: "3rd unlocked upgrade", multiplier: "1.45x" },
  { order: "4th unlocked upgrade", multiplier: "1.75x" },
];

const upgradeRows = [
  {
    name: "Upgraded Oven",
    effect: "Increases bakery bake output; reduces rug effectiveness against the bakery",
    actions: "1,500 bake actions",
    cookies: "900,000 cookies",
    contributors: "12",
  },
  {
    name: "Propaganda Office",
    effect: "Reduces boost cost; increases boost success chance",
    actions: "360 successful boosts",
    cookies: "1,800,000 cookies",
    contributors: "10",
  },
  {
    name: "Robotic Cleaners",
    effect: "Reduces cleanup cost; reduces rug duration after cleanup",
    actions: "100 cleanup actions",
    cookies: "650,000 cookies",
    contributors: "8",
  },
  {
    name: "Sabotage Workshop",
    effect: "Reduces rug cost; increases rug success chance against parity-or-stronger targets only",
    actions: "140 successful rugs",
    cookies: "800,000 cookies",
    contributors: "10",
  },
];

export default function Season5({ activeSection }) {
  return (
    <>
      {activeSection === "s5-overview" && (
        <>
          <SectionTitle>Overview</SectionTitle>
          <P>
            Season 5 brings grouped bakeries back to the center of the game,
            but with stronger governance and clearer long-term progression. The
            season focuses on {SHOW_SEASON5_PLAYER_SKILLS ? "five" : "four"} major buckets: score-based payouts,
            persistent rugs and parity systems, controlled bakery admission,
            {SHOW_SEASON5_PLAYER_SKILLS
              ? " personal skills, and shared bakery upgrades."
              : " and shared bakery upgrades."}
          </P>
          <P>
            Group play has more room for planning this season. Leaders get
            better access control, members get clearer ways to contribute, and
            bakeries share progression that lasts for the season.
          </P>
          <Callout type="info" title="Formation Window">
            Team formation opens Wednesday. During that window, players can
            create bakeries and join bakeries, but baking is not live yet.
            Baking starts Thursday so teams have time to organize before score
            starts moving.
          </Callout>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <StatCard label="Bakery Size" value="50" sub="member cap" />
            <StatCard label="Placement Pool" value="100%" sub="top 10 only, score-weighted" />
            <StatCard label="Baking Cadence" value="5 blocks" sub="once baking opens" />
            {SHOW_SEASON5_PLAYER_SKILLS && (
              <StatCard label="Skill Choices" value="3" sub="random options on entry" />
            )}
            <StatCard label="Shared Upgrades" value="4" sub="permanent bakery-wide unlocks" />
          </div>

          <SubTitle>Season 5 Focus</SubTitle>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <FeatureCard
              title="Payouts & Score"
              accent="#1d4ed8"
              description="Top-10 qualification still matters, but payout share now continues to move with final score instead of freezing into fixed rank buckets."
            />
            <FeatureCard
              title="Rugs & Parity"
              accent="#8b5cf6"
              description="The Season 4 combat curves carry forward so underdog fights, parity pressure, and congestion still shape meaningful attacks."
            />
            <FeatureCard
              title="Bakery Governance"
              accent="#35b0e4"
              description="Request-based entry, optional passwords, and delegated request review make larger bakeries easier to organize."
            />
            <FeatureCard
              title="Shared Upgrades"
              accent="#DC8360"
              description="Bakeries collaborate toward permanent unlocks that increase output, pressure, support, and broader seasonal coordination."
            />
            <FeatureCard
              title="Formation Window"
              accent="#f59e0b"
              description="Bakeries can form before baking begins, giving players a fairer start across timezones."
            />
            {SHOW_SEASON5_PLAYER_SKILLS && (
              <FeatureCard
                title="Player Skills"
                accent="#e5719a"
                description="Each player selects one active skill, either from three random entry options or later by paying for a specific store skill."
              />
            )}
          </div>

          <SubTitle>Changelog</SubTitle>
          <Changelog entries={changelog} />
        </>
      )}

      {activeSection === "s5-payouts" && (
        <>
          <SectionTitle>Payouts & Score</SectionTitle>
          <P>
            Season 5 uses one placement pool: <strong>100%</strong> of the
            seasonal prize pool is reserved for the top 10 bakeries. The top 10
            still qualify by rank, but payout inside that group is based on
            final season score instead of fixed rank buckets.
          </P>

          <SubTitle>Prize Pool</SubTitle>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
              marginBottom: 20,
            }}
          >
            <FeatureCard
              title="Placement Pool 100%"
              accent="#35b0e4"
              description="Reserved for the top 10 bakeries. Qualification is rank-based, but payout share is determined by final season score."
            />
          </div>

          <SubTitle>Placement Pool</SubTitle>
          <P>
            Only the top 10 bakeries qualify. Once qualified, each bakery's
            placement payout is proportional to its final score share inside the
            top 10 rather than a fixed percentage by final rank.
          </P>
          <Code>
            <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
{`bakery placement payout =
  (bakery_final_score / total_final_score_of_top_10)
  * total_prize_pool`}
            </pre>
          </Code>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Placement Pool Rule</Th>
                <Th>Why It Matters</Th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <Td highlight>Only top 10 bakeries qualify</Td>
                <Td>Staying in the top 10 still matters</Td>
              </tr>
              <tr>
                <Td highlight>Payout share follows final score</Td>
                <Td>Continuing to bake continues to increase payout share</Td>
              </tr>
              <tr>
                <Td highlight>No fixed rank percentages inside top 10</Td>
                <Td>Front-runners cannot coast once a lead is secured</Td>
              </tr>
            </tbody>
          </TableWrapper>

          <SubTitle>Score</SubTitle>
          <P>
            Cookies grant score, and score-per-cookie increases over the course
            of the season. Later baking is therefore worth more score than early
            baking, which keeps trailing bakeries and active contenders
            incentivized to keep pushing.
          </P>
          <Code>
            <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
{`score = cookies_baked * score_scaler(day)

score_scaler(day) = 1 + (0.05 * day)`}
            </pre>
          </Code>
          <MechanicCurveChart
            title="Score Scaler Over Time"
            subtitle="Each extra day adds another 5% score per baked cookie"
            xLabel="Day of season"
            yLabel="Score per cookie"
            minY={100}
            maxX={scoreScalerMaxX}
            maxY={scoreScalerMaxY}
            xTicks={scoreScalerXTicks}
            yTicks={scoreScalerYTicks}
            color="#35b0e4"
            points={scoreScalerCurve}
            formatX={(value) => `D${value}`}
            formatY={(value) => `${(value / 100).toFixed(2)}x`}
          />
          <TableWrapper>
            <thead>
              <tr>
                <Th>Day</Th>
                <Th align="right">Score Scaler</Th>
                <Th align="right">Score Per Cookie</Th>
              </tr>
            </thead>
            <tbody>
              {scoreExamples.map((row) => (
                <tr key={row.day}>
                  <Td highlight>{row.day}</Td>
                  <Td align="right">{row.scaler}</Td>
                  <Td align="right">{row.scorePerCookie}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>

          <Callout type="info" title="Season incentive change">
            This structure preserves winner upside, but it weakens the incentive
            for a leading bakery to stop baking once it has created distance.
            Staying active keeps growing score, and growing score keeps growing
            payout share.
          </Callout>
          <Callout type="tip" title="Simple way to read it">
            The prize pool is not divided into separate buckets. The full pool
            follows score share among the top 10 bakeries.
          </Callout>
        </>
      )}

      {activeSection === "s5-combat" && (
        <>
          <SectionTitle>Rugs, Parity & Caps</SectionTitle>
          <P>
            Season 5 carries forward the Season 4 combat tuning. Rug cost still
            depends on matchup, rug chance still depends on parity, and recent
            rug traffic still creates a temporary congestion premium.
          </P>

          <SubTitle>Baking Cadence & Action Caps</SubTitle>
          <P>
            Once baking opens, each bakery can bake every <strong>5 blocks</strong>.
            Auto-baking follows that faster cadence for players who leave it on.
            Boost and rug stacking limits are unchanged, so the faster bake
            window does not mean unlimited overlapping boosts or rugs.
          </P>

          <SubTitle>Rug Matchup Multiplier</SubTitle>
          <P>
            Matchup multiplier changes <strong>rug cost</strong>. Deep punch-ups
            receive less penalty than bully attacks, while extreme overmatch
            setups pay sharply higher premiums.
          </P>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Attacker Strength as % of Target</Th>
                <Th align="right">Rug Cost Multiplier</Th>
                <Th>Interpretation</Th>
              </tr>
            </thead>
            <tbody>
              {matchupRows.map((row) => (
                <tr key={row.label}>
                  <Td highlight>{row.label}</Td>
                  <Td align="right">{row.multiplier}</Td>
                  <Td>{row.interpretation}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
          <MechanicCurveChart
            title="Matchup Cost Curve"
            subtitle="Attacker strength relative to target vs. rug cost multiplier"
            xLabel="Attacker strength as % of target"
            yLabel="Cost multiplier"
            maxX={900}
            maxY={650}
            xTicks={[0, 20, 35, 50, 70, 100, 130, 160, 200, 300, 500, 800]}
            yTicks={[100, 200, 300, 400, 500, 600]}
            color="#e5719a"
            step
            points={matchupBreakpoints.map((row) => ({ x: row.x, y: row.y * 100 }))}
            formatX={(value) => `${value}%`}
            formatY={(value) => `${(value / 100).toFixed(2)}x`}
          />

          <SubTitle>Rug Parity Scaling</SubTitle>
          <P>
            Parity scaling changes <strong>rug chance to land</strong>. Very
            weak attackers still lose substantial odds, but chance ramps up
            toward full listed hit rate as the attacker approaches parity.
          </P>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Attacker Strength as % of Target</Th>
                <Th align="right">Hit-Rate Scaler</Th>
                <Th>Interpretation</Th>
              </tr>
            </thead>
            <tbody>
              {parityRows.map((row) => (
                <tr key={row.label}>
                  <Td highlight>{row.label}</Td>
                  <Td align="right">{row.scaler}</Td>
                  <Td>{row.interpretation}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
          <MechanicCurveChart
            title="Parity Hit-Rate Curve"
            subtitle="Attacker strength relative to target vs. effective rug chance"
            xLabel="Attacker strength as % of target"
            yLabel="Chance scaler"
            maxX={120}
            maxY={110}
            xTicks={[0, 20, 35, 50, 70, 100]}
            yTicks={[40, 55, 70, 85, 95, 100]}
            color="#35b0e4"
            step
            points={parityBreakpoints}
            formatX={(value) => `${value}%`}
            formatY={(value) => `${value}%`}
          />

          <SubTitle>Congestion Cooldown</SubTitle>
          <P>
            The congestion premium starts at +100% immediately after a rug
            expires and decays to zero across 30 minutes. This keeps repeated
            pressure expensive even when matchup and parity line up.
          </P>
          <MechanicCurveChart
            title="Congestion Cost Curve"
            subtitle="Extra rug cost after the last rug on that bakery expires"
            xLabel="Minutes since rug expiry"
            yLabel="Extra cost"
            maxX={30}
            maxY={100}
            xTicks={[0, 5, 10, 15, 20, 25, 30]}
            yTicks={[0, 25, 50, 75, 100]}
            color="#f59e0b"
            points={congestionCurve}
            formatX={(value) => `${value}m`}
            formatY={(value) => `+${value}%`}
          />

          <Callout type="warning" title="What changes cost vs. chance">
            Matchup changes rug cost. Parity changes effective hit chance.
            Congestion adds a temporary extra cost premium on top.
          </Callout>
        </>
      )}

      {activeSection === "s5-calculator" && (
        <ScoreCalculator />
      )}

      {activeSection === "s5-governance" && (
        <>
          <SectionTitle>Bakery Governance</SectionTitle>
          <P>
            Season 5 expands bakery management so leaders can scale beyond the
            fully open or fully closed models. Entry control becomes flexible,
            reviewable, and easier to delegate.
          </P>

          <SubTitle>Request to Join Bakery</SubTitle>
          <P>
            When a leader creates a bakery, they can enable a{" "}
            <strong>request-to-join</strong> flow. This same setting can be
            toggled later from the bakery settings window, so bakeries can
            tighten or loosen admission rules as the season evolves.
          </P>
          <P>
            Request review can also sit on top of a password. That means a
            leaked or widely shared password does not automatically let every
            player into the bakery.
          </P>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
              marginBottom: 24,
            }}
          >
            {governanceFeatures.map((feature) => (
              <div
                key={feature.label}
                style={{
                  background: feature.background,
                  border: `1px solid ${feature.accent}`,
                  borderRadius: "16px",
                  padding: "16px 18px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                }}
              >
                <div style={{ marginBottom: 8 }}>
                  <Badge variant="info">{feature.label}</Badge>
                </div>
                <div
                  style={{
                    fontSize: "13px",
                    color: "#5f5f5f",
                    lineHeight: 1.6,
                  }}
                >
                  {feature.detail}
                </div>
              </div>
            ))}
          </div>

          <SubTitle>Approval Flow</SubTitle>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
              marginBottom: 24,
            }}
          >
            {joinFlowSteps.map((item) => (
              <StepCard
                key={item.step}
                step={item.step}
                title={item.title}
                detail={item.detail}
              />
            ))}
          </div>

          <SubTitle>Bakery Roles</SubTitle>
          <P>
            Leaders can designate other players to help handle bakery join
            requests. This adds a smaller review layer without turning
            every trusted member into a full leader.
          </P>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Role</Th>
                <Th>Join Flow Control</Th>
                <Th>Pending Queue</Th>
                <Th>Security Scope</Th>
              </tr>
            </thead>
            <tbody>
              {permissionRows.map((row) => (
                <tr key={row.role}>
                  <Td highlight>{row.role}</Td>
                  <Td>{row.joinFlow}</Td>
                  <Td>{row.queue}</Td>
                  <Td>{row.security}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>

          <SubTitle>Bakery Size</SubTitle>
          <P>
            Season 5 raises the bakery cap to <strong>50 members</strong>. That
            larger size makes request review, delegated queue review, and
            collaborative progression substantially more important.
          </P>

          <Callout type="tip" title="Why this matters">
            Request-based entry, passwords, and delegated approvals work best
            together. Larger groups can stay organized while still choosing how
            open or selective they want their bakery to be.
          </Callout>
        </>
      )}

      {SHOW_SEASON5_PLAYER_SKILLS && activeSection === "s5-skills" && (
        <>
          <SectionTitle>Player Skills</SectionTitle>
          <P>
            Player Skills are a personal advantage layer on top of the core
            bakery game. Right after a user creates or joins a bakery, they
            choose one skill from three random options pulled from the available
            pool.
          </P>
          <P>
            Your skill affects how you help the bakery. Different member skill
            mixes can push bakeries toward stronger baking, cheaper support,
            better rug pressure, or stronger defense. Later in the season, you
            can spend a large amount of cookies to buy a specific skill from the
            full pool.
          </P>

          <Callout type="tip" title="One active skill">
            You can only have one active skill at a time. If you activate a new
            skill, the old one is cleared after you confirm the swap.
          </Callout>

          <SubTitle>Skill Choice Loop</SubTitle>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
              marginBottom: 24,
            }}
          >
            {skillLoopSteps.map((item) => (
              <StepCard
                key={item.step}
                step={item.step}
                title={item.title}
                detail={item.detail}
              />
            ))}
          </div>

          <SubTitle>Core Rules</SubTitle>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Rule</Th>
                <Th>What Happens</Th>
                <Th>Why It Matters</Th>
              </tr>
            </thead>
            <tbody>
              {skillRuleRows.map((row) => (
                <tr key={row.rule}>
                  <Td highlight>{row.rule}</Td>
                  <Td>{row.behavior}</Td>
                  <Td>{row.reason}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>

          <SubTitle>Example Skill Pool</SubTitle>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Skill</Th>
                <Th>Effect</Th>
                <Th>Category</Th>
              </tr>
            </thead>
            <tbody>
              {skillSummaryRows.map((row) => (
                <tr key={row.name}>
                  <Td highlight>{row.name}</Td>
                  <Td>{row.effect}</Td>
                  <Td>{row.category}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>

          <SubTitle>Skills Store Tab</SubTitle>
          <P>
            The store has a Skills tab where you can buy a specific skill from
            the full pool. This is expensive, and the price can increase after
            each skill purchase.
          </P>
          <P>
            Buying a new skill activates it and removes your previous active
            skill. You will be asked to confirm before the swap is completed.
          </P>

          <SubTitle>Member Visibility</SubTitle>
          <P>
            Active skills are visible on bakery member lists and join requests.
            Founders and managers can evaluate applicants and current members
            based on the skill they bring to the bakery, not only their raw
            activity.
          </P>

          <Callout type="info" title="Skills Shape Bakery Identity">
            Skills are part of bakery composition. A member's active skill can
            affect boost planning, rug strategy, defensive coverage, and join
            decisions.
          </Callout>
        </>
      )}

      {activeSection === "s5-upgrades" && (
        <>
          <SectionTitle>Bakery Upgrades</SectionTitle>
          <P>
            Shared Bakery Upgrades are a bakery-wide progression system that
            gives teams a collaborative seasonal goal. Each unlocked upgrade
            grants a permanent bakery-wide effect for the rest of the season,
            and the number of unlocked upgrades becomes the bakery's level.
          </P>
          <P>
            Upgrades give members more reasons to contribute throughout the
            season and give bakeries a strategic identity beyond raw leaderboard
            position.
          </P>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <StatCard label="Bakery Level" value="0-4" sub="equal to upgrades unlocked" />
            <StatCard label="Unlock Gates" value="3" sub="actions, cookies, contributors" />
            <StatCard label="Shared Upgrades" value="4" sub="same set for every bakery" />
            <StatCard label="Scaling Inputs" value="2" sub="bakery size and unlock order" />
          </div>

          <SubTitle>Core Unlock Rule</SubTitle>
          <P>
            Every shared upgrade has three requirements. The upgrade unlocks
            immediately once <strong>all three</strong> are met.
          </P>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <FeatureCard
              title="Action Goal"
              accent="#35b0e4"
              description="Complete a themed number of qualifying actions for that upgrade."
            />
            <FeatureCard
              title="Cookie Goal"
              accent="#DC8360"
              description="Contribute a fixed number of cookies toward the unlock."
            />
            <FeatureCard
              title="Unique Contributors"
              accent="#e5719a"
              description="Meet a minimum number of distinct bakery members contributing to the unlock."
            />
          </div>

          <SubTitle>Bakery Level</SubTitle>
          <Code>
            <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
{`0 upgrades unlocked = Bakery Level 0
3 upgrades unlocked = Bakery Level 3
4 upgrades unlocked = Bakery Level 4`}
            </pre>
          </Code>

          <Callout type="info" title="Season 5 Upgrade Set">
            Season 5 has four shared upgrade types. Exact percentages can change
            by season and should be checked in-game, but each upgrade's role is
            fixed for this season.
          </Callout>

          <SubTitle>Size Scaling</SubTitle>
          <P>
            Upgrade requirements scale by committed bakery size. A committed
            member is a player who has been in the bakery for at least 24 hours
            after baking starts and has completed at least 10 qualifying actions
            for that bakery after baking starts. Formation time does not count
            toward the 24-hour requirement.
          </P>
          <P>
            Upgrade progress can start once baking starts, but only committed
            members count toward size bands, unique contributor requirements,
            and per-player cookie caps. This keeps upgrade targets tied to
            players who are actually part of the bakery's seasonal push.
          </P>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Bakery Size Band</Th>
                <Th align="right">Size Multiplier</Th>
                <Th>Per-Player Cookie Cap</Th>
                <Th align="right">Unique Contributor Bonus</Th>
              </tr>
            </thead>
            <tbody>
              {sizeScalingRows.map((row) => (
                <tr key={row.members}>
                  <Td highlight>{row.members}</Td>
                  <Td align="right">{row.multiplier}</Td>
                  <Td>{row.cookieCap}</Td>
                  <Td align="right">{row.bonus}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>

          <SubTitle>Unlock Order Scaling</SubTitle>
          <P>
            Later upgrades become meaningfully harder, so full Bakery Level 4 is
            a real seasonal achievement.
          </P>
          <P>
            The targets are intentionally tuned high. Fully unlocking all four
            upgrades is meant to take an active, dedicated bakery most of the
            baking window, and many bakeries should finish the season with only
            a subset unlocked.
          </P>
          <P>
            Some upgrades are deliberately heavier choices. Propaganda Office
            has the highest base requirements because boost efficiency is a
            broad strategic advantage, so chasing it slows a bakery's path to
            later levels.
          </P>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Upgrade Unlock Order</Th>
                <Th align="right">Unlock Multiplier</Th>
              </tr>
            </thead>
            <tbody>
              {unlockOrderRows.map((row) => (
                <tr key={row.order}>
                  <Td highlight>{row.order}</Td>
                  <Td align="right">{row.multiplier}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>

          <SubTitle>How Targets Scale</SubTitle>
          <P>
            Upgrade targets are based on two things: how many committed members
            the bakery has, and how many upgrades the bakery has already
            unlocked. Bigger committed bakeries get bigger targets, and later
            upgrades are harder than earlier ones.
          </P>
          <P>
            In the 1-10 committed-member band, the per-player cookie cap expands
            only enough for all committed members together to be able to finish
            the cookie requirement. Larger bakeries keep stricter caps so no
            single member can carry a shared upgrade.
          </P>
          <P>
            Cookie targets scale aggressively with bakery size because large
            bakeries may coordinate many high-efficiency bakers. The goal is for
            every size band to need sustained seasonal baking for a full Level 4
            unlock, not just the smaller bands.
          </P>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <FeatureCard
              title="Bakery Size"
              accent="#35b0e4"
              description="Targets use the bakery's committed-member size band while the upgrade is still incomplete."
            />
            <FeatureCard
              title="Unlock Order"
              accent="#DC8360"
              description="The first upgrade is easiest. Each later upgrade needs more total team contribution."
            />
            <FeatureCard
              title="Contribution Limits"
              accent="#e5719a"
              description="Per-player cookie caps and contributor requirements keep upgrades team-driven."
            />
          </div>

          <SubTitle>Targets Can Rise</SubTitle>
          <P>
            Upgrade targets are not locked by the first contribution. While an
            upgrade is incomplete, its requirements use the highest
            committed-member size band the bakery has reached since baking
            opened.
          </P>
          <P>
            If the bakery grows from 10 committed members to 25 or 50 committed
            members before an upgrade unlocks, that incomplete upgrade's targets
            increase to the new band. Targets never decrease while incomplete.
            Once an upgrade unlocks, its completed target is final.
          </P>
          <Callout type="warning" title="Growing Bakeries">
            The base cookie goals are intentionally high enough that unlocking
            all four upgrades at any size should require sustained seasonal
            baking. Starting small does not make a fast full unlock cheap.
          </Callout>

          <SubTitle>Shared Upgrade Set</SubTitle>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Upgrade</Th>
                <Th>Effect</Th>
                <Th align="right">Base Action Goal</Th>
                <Th align="right">Base Cookie Goal</Th>
                <Th align="right">Base Unique Contributors</Th>
              </tr>
            </thead>
            <tbody>
              {upgradeRows.map((row) => (
                <tr key={row.name}>
                  <Td highlight>{row.name}</Td>
                  <Td>{row.effect}</Td>
                  <Td align="right">{row.actions}</Td>
                  <Td align="right">{row.cookies}</Td>
                  <Td align="right">{row.contributors}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>
        </>
      )}
    </>
  );
}

function FeatureCard({ title, description, accent }) {
  return (
    <div
      style={{
        background: "#ffffff",
        border: `1px solid ${accent}`,
        borderRadius: "16px",
        padding: "16px 18px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
      }}
    >
      <div
        style={{
          fontSize: "14px",
          fontWeight: 700,
          color: "#484646",
          marginBottom: 8,
        }}
      >
        {title}
      </div>
      <div style={{ fontSize: "13px", color: "#5f5f5f", lineHeight: 1.6 }}>
        {description}
      </div>
    </div>
  );
}

function StepCard({ step, title, detail }) {
  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #e8e4e0",
        borderRadius: "16px",
        padding: "16px 18px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
      }}
    >
      <div style={{ marginBottom: 10 }}>
        <Badge variant="blue">Step {step}</Badge>
      </div>
      <div
        style={{
          fontSize: "14px",
          fontWeight: 700,
          color: "#484646",
          marginBottom: 8,
        }}
      >
        {title}
      </div>
      <div style={{ fontSize: "13px", color: "#5f5f5f", lineHeight: 1.6 }}>
        {detail}
      </div>
    </div>
  );
}

function getScoreScaler(day) {
  return 1 + day * 0.05;
}

function formatCompactNumber(value) {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(value % 1000000 === 0 ? 0 : 1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`;
  }
  return `${Math.round(value)}`;
}

function ScoreCalculator() {
  const [cookiesBaked, setCookiesBaked] = useState(100000);
  const [dayOfSeason, setDayOfSeason] = useState(7);

  const clampedCookies = Math.max(0, cookiesBaked);
  const clampedDay = Math.max(0, Math.min(7, dayOfSeason));
  const scoreScaler = getScoreScaler(clampedDay);
  const scoreAdded = clampedCookies * scoreScaler;
  const baselineScore = clampedCookies;
  const extraScore = scoreAdded - baselineScore;
  const lateSeasonGain = ((scoreScaler - 1) * 100).toFixed(0);

  return (
    <>
      <SectionTitle>Score Calculator</SectionTitle>
      <P>
        This calculator answers a narrow Season 5 question: if a bakery bakes a
        given number of cookies on a selected day, how much score does that add
        under the seasonal score scaler?
      </P>
      <P>
        It does not try to simulate an entire bakery's full-season score path.
        It is meant to make the increasing value of late-season baking easier
        to reason about.
      </P>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <InputCard
          label="Cookies baked"
          value={clampedCookies}
          min={0}
          max={5000000}
          step={1000}
          onChange={setCookiesBaked}
          accent="#35b0e4"
          helper="Cookies added by this batch or planned bake window"
        />
        <InputCard
          label="Day of season"
          value={clampedDay}
          min={0}
          max={7}
          step={1}
          onChange={setDayOfSeason}
          accent="#e5719a"
          helper="Season 5 assumes a 7-day season"
        />
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 24,
        }}
      >
        <StatCard
          label="Score Scaler"
          value={`${scoreScaler.toFixed(2)}x`}
          sub={`Day ${clampedDay}`}
        />
        <StatCard
          label="Score Added"
          value={formatCompactNumber(scoreAdded)}
          sub={`${formatCompactNumber(clampedCookies)} cookies baked`}
        />
        <StatCard
          label="Extra vs Day 0"
          value={formatCompactNumber(extraScore)}
          sub={`+${lateSeasonGain}% more score`}
        />
        <StatCard
          label="Score Per Cookie"
          value={scoreScaler.toFixed(2)}
          sub="each cookie's score value"
        />
      </div>

      <MechanicCurveChart
        title="Score Value by Day"
        subtitle="Later baking is worth more score per cookie across the 7-day season"
        xLabel="Day of season"
        yLabel="Score per cookie"
        minY={100}
        maxX={scoreScalerMaxX}
        maxY={scoreScalerMaxY}
        xTicks={scoreScalerXTicks}
        yTicks={scoreScalerYTicks}
        color="#35b0e4"
        points={scoreScalerCurve}
        formatX={(value) => `D${value}`}
        formatY={(value) => `${(value / 100).toFixed(2)}x`}
      />

      <Code>
        <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
{`score_added = cookies_baked * score_scaler(day)

example:
${formatCompactNumber(clampedCookies)} cookies on Day ${clampedDay}
= ${formatCompactNumber(clampedCookies)} * ${scoreScaler.toFixed(2)}
= ${formatCompactNumber(scoreAdded)} score`}
        </pre>
      </Code>

      <Callout type="info" title="Why this matters">
        Because placement payout follows final score share inside the top 10,
        late-season score gains remain valuable even for bakeries that are
        already safely qualified.
      </Callout>
    </>
  );
}

function InputCard({
  label,
  value,
  min,
  max,
  step,
  onChange,
  accent,
  helper,
}) {
  return (
    <div>
      <label
        style={{
          display: "block",
          fontSize: "12px",
          color: "#9a918a",
          textTransform: "uppercase",
          letterSpacing: "0.5px",
          fontWeight: 600,
          marginBottom: 6,
        }}
      >
        {label}
      </label>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{
          width: "100%",
          padding: "10px 12px",
          border: "1px solid #e8e4e0",
          borderRadius: "10px",
          fontSize: "14px",
          fontFamily: "inherit",
          color: "#484646",
          background: "#ffffff",
          outline: "none",
          boxSizing: "border-box",
        }}
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ width: "100%", marginTop: 12, accentColor: accent }}
      />
      <div style={{ fontSize: "12px", color: "#9a918a", marginTop: 6 }}>
        {helper}
      </div>
    </div>
  );
}

function MechanicCurveChart({
  title,
  subtitle,
  xLabel,
  yLabel,
  maxX,
  maxY,
  minY = 0,
  xTicks,
  yTicks,
  color,
  points,
  formatX = (value) => `${value}`,
  formatY = (value) => `${value}`,
  step = false,
}) {
  const width = 640;
  const height = 320;
  const padding = { top: 24, right: 24, bottom: 54, left: 72 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const yRange = Math.max(1, maxY - minY);

  const getX = (value) => padding.left + (value / maxX) * plotWidth;
  const getY = (value) =>
    padding.top + plotHeight - ((value - minY) / yRange) * plotHeight;

  const path = points
    .map((point, index) => {
      const command = index === 0 ? "M" : "L";
      if (!step || index === 0) {
        return `${command} ${getX(point.x).toFixed(2)} ${getY(point.y).toFixed(2)}`;
      }
      const previous = points[index - 1];
      return `L ${getX(point.x).toFixed(2)} ${getY(previous.y).toFixed(2)} L ${getX(point.x).toFixed(2)} ${getY(point.y).toFixed(2)}`;
    })
    .join(" ");

  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #e8e4e0",
        borderRadius: "18px",
        padding: "16px 16px 12px",
        marginBottom: 24,
        boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
      }}
    >
      <div style={{ marginBottom: 8 }}>
        <div style={{ fontSize: "15px", fontWeight: 700, color: "#484646" }}>
          {title}
        </div>
        <div style={{ fontSize: "12px", color: "#9a918a" }}>{subtitle}</div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: "100%", height: "auto", display: "block" }}
        role="img"
        aria-label={title}
      >
        {yTicks.map((tick) => (
          <g key={`y-${tick}`}>
            <line
              x1={padding.left}
              x2={width - padding.right}
              y1={getY(tick)}
              y2={getY(tick)}
              stroke="#f0ece8"
              strokeWidth="1"
            />
            <text
              x={padding.left - 10}
              y={getY(tick) + 4}
              textAnchor="end"
              fontSize="11"
              fill="#9a918a"
              fontFamily="inherit"
            >
              {formatY(tick)}
            </text>
          </g>
        ))}

        {xTicks.map((tick) => (
          <g key={`x-${tick}`}>
            <line
              x1={getX(tick)}
              x2={getX(tick)}
              y1={padding.top}
              y2={height - padding.bottom}
              stroke="#f6f3f0"
              strokeWidth="1"
            />
            <text
              x={getX(tick)}
              y={height - padding.bottom + 18}
              textAnchor="middle"
              fontSize="11"
              fill="#9a918a"
              fontFamily="inherit"
            >
              {formatX(tick)}
            </text>
          </g>
        ))}

        <line
          x1={padding.left}
          x2={padding.left}
          y1={padding.top}
          y2={height - padding.bottom}
          stroke="#d8d1cb"
          strokeWidth="1.5"
        />
        <line
          x1={padding.left}
          x2={width - padding.right}
          y1={height - padding.bottom}
          y2={height - padding.bottom}
          stroke="#d8d1cb"
          strokeWidth="1.5"
        />

        <path
          d={path}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((point) => (
          <circle
            key={`${point.x}-${point.y}`}
            cx={getX(point.x)}
            cy={getY(point.y)}
            r="4"
            fill={color}
            stroke="#ffffff"
            strokeWidth="2"
          />
        ))}

        <text
          x={width / 2}
          y={height - 10}
          textAnchor="middle"
          fontSize="12"
          fill="#7a726b"
          fontFamily="inherit"
        >
          {xLabel}
        </text>
        <text
          x={18}
          y={height / 2}
          textAnchor="middle"
          fontSize="12"
          fill="#7a726b"
          fontFamily="inherit"
          transform={`rotate(-90 18 ${height / 2})`}
        >
          {yLabel}
        </text>
      </svg>
    </div>
  );
}
