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

const season5Sections = [
  { id: "s5-overview", title: "Overview", icon: "🍞" },
  { id: "s5-payouts", title: "Payouts & Score", icon: "🏆" },
  { id: "s5-combat", title: "Rugs, Parity & Caps", icon: "⚔️" },
  { id: "s5-calculator", title: "Score Calculator", icon: "🧮" },
  { id: "s5-governance", title: "Bakery Governance", icon: "🏠" },
  { id: "s5-upgrades", title: "Bakery Upgrades", icon: "⬆️" },
];

export const meta = {
  id: "season-5",
  number: 5,
  title: "Season 5",
  subtitle: "Score-weighted payouts, bakery governance, and shared upgrades",
  status: "upcoming",
  sections: season5Sections,
};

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
    description: "Once baking opens, each baker can bake every 5 blocks",
  },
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
  { lowerBound: 0, label: "<20%", multiplier: "2.00x", interpretation: "Large strength gap against the attacker" },
  { lowerBound: 20, label: "20%+", multiplier: "1.70x", interpretation: "Attacker remains far below target strength" },
  { lowerBound: 35, label: "35%+", multiplier: "1.40x", interpretation: "Attacker is below target strength" },
  { lowerBound: 50, label: "50%+", multiplier: "1.15x", interpretation: "Attacker is closer to target strength" },
  { lowerBound: 70, label: "70%+", multiplier: "1.00x", interpretation: "Parity starts" },
  { lowerBound: 130, label: "130%+", multiplier: "1.00x", interpretation: "Parity ends" },
  { lowerBound: 160, label: "160%+", multiplier: "1.20x", interpretation: "Attacker is stronger than target" },
  { lowerBound: 200, label: "200%+", multiplier: "1.60x", interpretation: "Attacker is much stronger than target" },
  { lowerBound: 300, label: "300%+", multiplier: "2.50x", interpretation: "Large strength advantage for attacker" },
  { lowerBound: 500, label: "500%+", multiplier: "4.00x", interpretation: "Extremely lopsided matchup" },
  { lowerBound: 800, label: "800%+", multiplier: "6.00x", interpretation: "Maximum matchup multiplier" },
];

const parityRows = [
  { lowerBound: 0, label: "<20%", scaler: "40%", interpretation: "Lowest effective hit-rate band" },
  { lowerBound: 20, label: "20%+", scaler: "55%", interpretation: "Reduced effective hit rate" },
  { lowerBound: 35, label: "35%+", scaler: "70%", interpretation: "Improved effective hit rate" },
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
      "Leaders can require approval before new players enter. Leaders and managers can adjust this later from bakery settings.",
    accent: "#35b0e4",
  },
  {
    label: "Optional Password",
    detail:
      "Passwords can still be used alongside request review. Leaders and managers can update password settings.",
    accent: "#e5719a",
  },
  {
    label: "Pending Queue",
    detail:
      "A dedicated UI shows pending join requests so authorized bakery staff can accept or deny them.",
    accent: "#DC8360",
  },
  {
    label: "Delegated Review",
    detail:
      "Managers can review pending requests, update access settings, and remove members during formation.",
    accent: "#8b5cf6",
  },
];

const permissionRows = [
  {
    role: "Leader",
    accessSettings: "Set access at creation; update password and request-to-join later",
    queue: "Accept or deny join requests",
    memberManagement: "Remove members during formation",
  },
  {
    role: "Manager",
    accessSettings: "Update password and request-to-join settings",
    queue: "Accept or deny join requests",
    memberManagement: "Remove members during formation",
  },
  {
    role: "Member",
    accessSettings: "No access-setting permissions",
    queue: "No queue access",
    memberManagement: "No member-management permissions",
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
      "Applicant requests entry and optionally provides the bakery password if one is required. Each player can have one pending request at a time.",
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
      "Approved players join immediately. Pending players can cancel their request if they want to apply to a different bakery.",
  },
];

const SMALL_BAKERY_UNIQUE_CONTRIBUTORS = 10;

const sizeScalingRows = [
  {
    members: "1-10 committed members",
    minCommittedMembers: 1,
    maxCommittedMembers: 10,
    sizeMultiplier: 1,
    multiplier: "1.00x",
    perPlayerCookieCapShare: 0.1,
    uniqueContributorTarget: 10,
    actionCap: "Target / committed members",
    cookieCap: "At least 10% of cookie target",
    contributors: "Up to 10 committed members",
  },
  {
    members: "11-25 committed members",
    minCommittedMembers: 11,
    maxCommittedMembers: 25,
    sizeMultiplier: 2.5,
    multiplier: "2.50x",
    perPlayerCookieCapShare: 0.075,
    uniqueContributorTarget: 15,
    actionCap: "1 / 15 of action target",
    cookieCap: "At least 7.5% of cookie target",
    contributors: "15 committed members",
  },
  {
    members: "26-50 committed members",
    minCommittedMembers: 26,
    maxCommittedMembers: 50,
    sizeMultiplier: 5,
    multiplier: "5.00x",
    perPlayerCookieCapShare: 0.05,
    uniqueContributorTarget: 20,
    actionCap: "5% of action target",
    cookieCap: "5% of cookie target",
    contributors: "20 committed members",
  },
];

const unlockOrderRows = [
  { order: "1st unlocked upgrade", multiplier: "1.00x", value: 1 },
  { order: "2nd unlocked upgrade", multiplier: "1.20x", value: 1.2 },
  { order: "3rd unlocked upgrade", multiplier: "1.45x", value: 1.45 },
  { order: "4th unlocked upgrade", multiplier: "1.75x", value: 1.75 },
];

const upgradeRows = [
  {
    name: "Upgraded Oven",
    effect: "+5% bakery bake output; incoming rugs are 5% less severe",
    baseActionGoal: 1500,
    baseCookieGoal: 1750000,
    actions: "1,500 bake actions",
    cookies: "1,750,000 cookies",
  },
  {
    name: "Propaganda Office",
    effect: "Boosts cost 10% less; +3 percentage points boost success chance",
    baseActionGoal: 120,
    baseCookieGoal: 3000000,
    actions: "120 successful boosts",
    cookies: "3,000,000 cookies",
  },
  {
    name: "Robotic Cleaners",
    effect: "Cleanup Crew costs 20% less; incoming rugs expire 15% faster",
    baseActionGoal: 40,
    baseCookieGoal: 1200000,
    actions: "40 cleanup actions",
    cookies: "1,200,000 cookies",
  },
  {
    name: "Sabotage Workshop",
    effect: "Rugs cost 10% less; +3 percentage points rug success chance against parity-or-stronger targets only",
    baseActionGoal: 140,
    baseCookieGoal: 1400000,
    actions: "140 successful parity-or-stronger rugs",
    cookies: "1,400,000 cookies",
  },
];

export default function Season5({ activeSection }) {
  return (
    <>
      {activeSection === "s5-overview" && (
        <>
          <SectionTitle>Overview</SectionTitle>
          <P>
            Season 5 brings group baking back as the main way to compete.
            Bakeries can build larger teams, manage entry more carefully, and
            work together on shared upgrades while final payouts follow each
            top-10 bakery's score share.
          </P>
          <P>
            Group play has more room for planning this season. Leaders get
            better access control, members get clearer ways to contribute, and
            bakeries share progression that lasts for the season.
          </P>
          <Callout type="info" title="Formation Window">
            Bakery formation opens May 7th, one day before baking begins.
            Players can create or join bakeries during this window, then start
            baking for score when Season 5 goes live on May 8th.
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
            <StatCard label="Prize Payouts" value="Top 10" sub="score-weighted" />
            <StatCard label="Baking Cadence" value="5 blocks" sub="per baker" />
            <StatCard label="Bakery Upgrades" value="4" sub="permanent boosts" />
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
              description="The top 10 bakeries qualify for payouts, and each qualified bakery's share is based on final score."
            />
            <FeatureCard
              title="Rugs & Parity"
              accent="#8b5cf6"
              description="Rug cost still depends on matchup strength, hit chance still depends on parity, and recent rug activity still adds temporary cost."
            />
            <FeatureCard
              title="Bakery Governance"
              accent="#35b0e4"
              description="Leaders can use join requests, optional passwords, and delegated review to manage larger bakeries."
            />
            <FeatureCard
              title="Shared Upgrades"
              accent="#DC8360"
              description="Members contribute actions, cookies, and participation toward permanent bakery-wide unlocks."
            />
            <FeatureCard
              title="Formation Window"
              accent="#f59e0b"
              description="Players can create or join bakeries on May 7th before baking for score begins on May 8th."
            />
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

          <SubTitle>Member Payout Split</SubTitle>
          <P>
            Inside a qualified bakery, member payout is proportional to each
            member's final score contribution to that bakery. This uses score,
            not raw cookies, so the daily score scaler is already included.
          </P>
          <Code>
            <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
{`member payout =
  bakery_placement_payout
  * (member_final_score_contribution / bakery_final_score)`}
            </pre>
          </Code>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Placement Pool Rule</Th>
                <Th>Player Impact</Th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <Td highlight>Only top 10 bakeries qualify</Td>
                <Td>Staying in the top 10 still matters</Td>
              </tr>
              <tr>
                <Td highlight>Payout share follows final score</Td>
                <Td>More final score increases that bakery's share of the top-10 pool</Td>
              </tr>
              <tr>
                <Td highlight>No fixed rank percentages inside top 10</Td>
                <Td>Final score gap matters, not only final rank</Td>
              </tr>
            </tbody>
          </TableWrapper>

          <SubTitle>Score</SubTitle>
          <P>
            Cookies grant score, and score-per-cookie increases over the course
            of the season. Later baking is therefore worth more score than early
            baking.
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

          <Callout type="info" title="How payout share moves">
            A qualified bakery's payout share can continue changing until the
            season ends. More final score increases its share of the top-10
            score total.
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
            Once baking opens, each baker can bake every <strong>5 blocks</strong>.
            Auto-baking follows that faster per-baker cadence for players who
            leave it on. Bakeries can have up to <strong>50 members</strong>,
            but active-effect limits are unchanged: each bakery can have only{" "}
            <strong>one active boost</strong> and{" "}
            <strong>one active rug</strong> at a time. Boosts do not stack with
            other boosts, and rugs do not stack with other rugs.
          </P>

          <SubTitle>Rug Matchup Multiplier</SubTitle>
          <P>
            Matchup multiplier changes <strong>rug cost</strong>. Attacks from
            far below target strength and attacks from far above target
            strength use different cost bands.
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
            Parity scaling changes <strong>rug chance to land</strong>. The
            effective hit rate increases as the attacker moves closer to the
            target's strength.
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
            expires and decays to zero across 30 minutes.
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
            toggled later from the bakery settings window by leaders or
            managers, so bakeries can tighten or loosen admission rules as the
            season evolves.
          </P>
          <P>
            Request review can also sit on top of a password. Players can only
            have one pending bakery request at a time, and they can cancel it if
            they want to request a different bakery.
          </P>
          <P>
            During the formation window before baking starts, leaders and
            managers can remove members from the bakery. Once baking is live,
            bakery membership is treated as active season participation.
          </P>
          <div className="season-card-grid season-card-grid--max-two">
            {governanceFeatures.map((feature) => (
              <FeatureCard
                key={feature.label}
                title={feature.label}
                description={feature.detail}
                accent={feature.accent}
              />
            ))}
          </div>

          <SubTitle>Approval Flow</SubTitle>
          <div className="season-card-grid season-card-grid--max-two">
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
            Leaders can designate managers to help run bakery access. Managers
            can change password and request-to-join settings, accept or deny
            join requests, and remove members during formation.
          </P>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Role</Th>
                <Th>Access Settings</Th>
                <Th>Pending Queue</Th>
                <Th>Member Management</Th>
              </tr>
            </thead>
            <tbody>
              {permissionRows.map((row) => (
                <tr key={row.role}>
                  <Td highlight>{row.role}</Td>
                  <Td>{row.accessSettings}</Td>
                  <Td>{row.queue}</Td>
                  <Td>{row.memberManagement}</Td>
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

          <Callout type="tip" title="Joining model">
            Request-based entry, passwords, and delegated approvals work best
            together. Larger groups can stay organized while still choosing how
            open or selective they want their bakery to be.
          </Callout>
        </>
      )}

      {activeSection === "s5-upgrades" && (
        <>
          <SectionTitle>Bakery Upgrades</SectionTitle>
          <P>
            Shared Bakery Upgrades are a bakery-wide progression system that
            gives teams a shared seasonal goal. Each upgrade starts from a base
            action goal and base cookie goal, then scales by bakery size and
            unlock order. When an upgrade is unlocked, its effect lasts for the
            rest of the season.
          </P>
          <P>
            A bakery's level is equal to the number of shared upgrades it has
            unlocked +1.
          </P>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <StatCard label="Bakery Level" value="1-5" sub="equal to upgrades unlocked +1" />
            <StatCard label="Unlock Gates" value="3" sub="actions, cookies, contributors" />
            <StatCard label="Shared Upgrades" value="4" sub="same set for every bakery" />
            <StatCard label="Scaling Inputs" value="2" sub="bakery size and unlock order" />
          </div>

          <SubTitle>Core Unlock Rule</SubTitle>
          <P>
            Every shared upgrade has three requirements. Once{" "}
            <strong>all three</strong> goals are met, the upgrade becomes
            available as a transaction that any bakery member can perform.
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
              description="Complete enough qualifying actions, with progress spread across the required contributors."
            />
            <FeatureCard
              title="Cookie Goal"
              accent="#DC8360"
              description="Contribute enough cookies to meet the scaled cookie target."
            />
            <FeatureCard
              title="Unique Contributors"
              accent="#e5719a"
              description="Meet the required number of committed contributors for both action progress and cookie progress."
            />
          </div>

          <SubTitle>Shared Upgrade Set</SubTitle>
          <P>
            Season 5 has four upgrades. The table below lists each
            upgrade's base goals before size and unlock-order multipliers are
            applied.
          </P>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Upgrade</Th>
                <Th>Effect</Th>
                <Th align="right">Base Action Goal</Th>
                <Th align="right">Base Cookie Goal</Th>
              </tr>
            </thead>
            <tbody>
              {upgradeRows.map((row) => (
                <tr key={row.name}>
                  <Td highlight>{row.name}</Td>
                  <Td>{row.effect}</Td>
                  <Td align="right">{row.actions}</Td>
                  <Td align="right">{row.cookies}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>

          <SubTitle>Size Scaling</SubTitle>
          <P>
            Upgrade requirements scale by committed bakery size. Committed
            bakery size means the number of committed members in the bakery.
            A 50-person bakery has larger targets than a 10-person bakery, but
            it also has more committed members who can contribute.
          </P>
          <P>
            A committed member is a player who has completed at least 10
            qualifying actions for that bakery after baking starts.
          </P>
          <P>
            Upgrade progress can start once baking starts, but only committed
            members count toward size bands, unique contributor requirements,
            per-player action caps, and per-player cookie caps. Action and
            cookie caps are applied separately to each committed contributor for
            each upgrade.
          </P>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Bakery Size Band</Th>
                <Th align="right">Size Multiplier</Th>
                <Th>Per-Player Action Cap</Th>
                <Th>Per-Player Cookie Cap</Th>
                <Th align="right">Unique Contributors</Th>
              </tr>
            </thead>
            <tbody>
              {sizeScalingRows.map((row) => (
                <tr key={row.members}>
                  <Td highlight>{row.members}</Td>
                  <Td align="right">{row.multiplier}</Td>
                  <Td>{row.actionCap}</Td>
                  <Td>{row.cookieCap}</Td>
                  <Td align="right">{row.contributors}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>

          <SubTitle>Unlock Order Scaling</SubTitle>
          <P>
            Later upgrades require more total progress. The first unlocked
            upgrade uses the base target, and each later unlock applies a larger
            multiplier.
          </P>
          <P>
            Full Bakery Level 5 requires all four shared upgrades. Bakeries can
            still finish the season with partial progress or a subset of
            upgrades unlocked.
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
            Final upgrade targets are based on the upgrade's base goals, the
            bakery's committed-member size band, and the number of upgrades
            already unlocked.
          </P>
          <Code>
            <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
{`final action target = base action goal * size multiplier * unlock-order multiplier

final cookie target = base cookie goal * size multiplier * unlock-order multiplier`}
            </pre>
          </Code>
          <P>
            In the 1-10 committed-member band, every committed member must
            contribute to the unlock. Larger bakeries have higher contributor
            requirements in their size band, and action and cookie progress use
            that same size-band contributor gate. Stricter per-contributor
            cookie caps can still require more members to help fund the cookie
            target.
          </P>
          <P>
            Small bakeries use the base target. Mid-size bakeries use the 2.50x
            size multiplier, and full bakeries use the 5.00x size multiplier.
          </P>
          <P>
            Unique contributor requirements scale by size band. Small bakeries
            need up to {SMALL_BAKERY_UNIQUE_CONTRIBUTORS} committed
            contributors, mid-size bakeries need 15, and full bakeries need 20.
            If a bakery has fewer committed members than its band requires,
            every committed member must contribute.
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
              description="Each committed contributor has their own action and cookie caps for each upgrade."
            />
          </div>

          <SubTitle>Upgrade Target Calculator</SubTitle>
          <UpgradeTargetCalculator />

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
            Starting small does not lock in smaller requirements. Incomplete
            upgrade targets rise when the bakery reaches a higher committed-size
            band.
          </Callout>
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

function formatWholeNumber(value) {
  return Math.round(value).toLocaleString("en-US");
}

function getUpgradeSizeBand(committedMembers) {
  return sizeScalingRows.find(
    (row) =>
      committedMembers >= row.minCommittedMembers &&
      committedMembers <= row.maxCommittedMembers,
  ) ?? sizeScalingRows[sizeScalingRows.length - 1];
}

function getUnlockOrder(unlockedCount) {
  return unlockOrderRows[Math.min(unlockOrderRows.length - 1, unlockedCount)];
}

function UpgradeTargetCalculator() {
  const [committedMembers, setCommittedMembers] = useState(50);
  const [unlockedCount, setUnlockedCount] = useState(0);

  const clampedCommittedMembers = Math.max(
    1,
    Math.min(50, Math.round(committedMembers)),
  );
  const clampedUnlockedCount = Math.max(0, Math.min(3, Math.round(unlockedCount)));
  const sizeBand = getUpgradeSizeBand(clampedCommittedMembers);
  const unlockOrder = getUnlockOrder(clampedUnlockedCount);
  const uniqueContributorGate = Math.min(
    clampedCommittedMembers,
    sizeBand.uniqueContributorTarget,
  );
  const calculatorRows = upgradeRows.map((upgrade) => {
    const cookieGoal =
      upgrade.baseCookieGoal * sizeBand.sizeMultiplier * unlockOrder.value;
    const actionGoal =
      upgrade.baseActionGoal * sizeBand.sizeMultiplier * unlockOrder.value;
    const capShare = Math.max(
      sizeBand.perPlayerCookieCapShare,
      1 / clampedCommittedMembers,
    );
    const perBakerActionCap = actionGoal / uniqueContributorGate;
    const perBakerCookieCap = cookieGoal * capShare;
    const capDrivenContributorMinimum = Math.ceil(1 / capShare);

    return {
      ...upgrade,
      actionGoal,
      cookieGoal,
      perBakerActionCap,
      perBakerCookieCap,
      capDrivenContributorMinimum,
      practicalContributorMinimum: Math.max(
        uniqueContributorGate,
        capDrivenContributorMinimum,
      ),
    };
  });
  return (
    <>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <InputCard
          label="Committed bakers"
          value={clampedCommittedMembers}
          min={1}
          max={50}
          step={1}
          onChange={setCommittedMembers}
          accent="#35b0e4"
          helper="Committed members counted for upgrade sizing"
        />
        <InputCard
          label="Upgrades already unlocked"
          value={clampedUnlockedCount}
          min={0}
          max={3}
          step={1}
          onChange={setUnlockedCount}
          accent="#DC8360"
          helper="Determines the next unlock-order multiplier"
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
          label="Size Band"
          value={`${sizeBand.minCommittedMembers}-${sizeBand.maxCommittedMembers}`}
          sub={`${sizeBand.multiplier} size multiplier`}
        />
        <StatCard
          label="Next Upgrade"
          value={unlockOrder.multiplier}
          sub={unlockOrder.order}
        />
        <StatCard
          label="Unique Gate"
          value={formatWholeNumber(uniqueContributorGate)}
          sub={`${sizeBand.uniqueContributorTarget} for this size band`}
        />
      </div>

      <TableWrapper>
        <thead>
          <tr>
            <Th>Upgrade</Th>
            <Th align="right">Action Goal</Th>
            <Th align="right">Per-Baker Action Cap</Th>
            <Th align="right">Cookie Goal</Th>
            <Th align="right">Per-Baker Cookie Cap</Th>
            <Th align="right">Minimum Bakers Needed</Th>
          </tr>
        </thead>
        <tbody>
          {calculatorRows.map((row) => (
            <tr key={row.name}>
              <Td highlight>{row.name}</Td>
              <Td align="right">{formatWholeNumber(row.actionGoal)}</Td>
              <Td align="right">{formatWholeNumber(row.perBakerActionCap)}</Td>
              <Td align="right">{formatWholeNumber(row.cookieGoal)}</Td>
              <Td align="right">{formatWholeNumber(row.perBakerCookieCap)}</Td>
              <Td align="right">
                {formatWholeNumber(row.practicalContributorMinimum)}
              </Td>
            </tr>
          ))}
        </tbody>
      </TableWrapper>

    </>
  );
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
        Use this calculator to see how much score a planned bake adds on a
        selected day under the seasonal score scaler.
      </P>
      <P>
        Compare the same cookie amount across different season days to see how
        later baking changes score value.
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
          helper="Season 5 is a 7-day season"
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

      <Callout type="info" title="Payout context">
        Placement payout follows final score share inside the top 10, so
        late-season score gains can change payout share until the season ends.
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
