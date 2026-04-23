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

export const meta = {
  id: "season-4",
  number: 4,
  title: "Season 4",
  subtitle: "Upcoming divisions, score-based rankings, and sharper rug scaling",
  status: "ended",
  sections: [
    { id: "s4-overview", title: "Overview", icon: "🍪" },
    { id: "s4-payouts", title: "Divisions, Payouts & Score", icon: "🏆" },
    { id: "s4-combat", title: "Rugs, Parity & Caps", icon: "⚔️" },
    { id: "s4-calculator", title: "Cost Calculator", icon: "🧮" },
  ],
};

const changelog = [
  {
    type: "changed",
    description: "Bakeries choose Standard or Open division at creation time",
  },
  {
    type: "changed",
    description: "Leaderboard ranking is based on score, not raw baked cookies",
  },
  {
    type: "changed",
    description: "Score per cookie increases linearly by 5% each day",
  },
  {
    type: "changed",
    description: "Standard division caps baking at 1 transaction per 20 blocks",
  },
  {
    type: "changed",
    description: "Open division caps baking at 1 transaction per block",
  },
  {
    type: "changed",
    description: "Rug matchup multiplier curve now ranges from 2.0x to 6.0x",
  },
  {
    type: "changed",
    description: "Rug parity scaler curve now ranges from 0.40x to 1.00x",
  },
  {
    type: "changed",
    description:
      "Payouts are split between Standard leaderboard, Standard activity, and Open leaderboard",
  },
];

const standardLeaderboardRows = [
  { place: "1", share: "10%" },
  { place: "2", share: "8%" },
  { place: "3", share: "6%" },
  { place: "4-10", share: "3.2% each" },
  { place: "11-25", share: "1.6% each" },
  { place: "26-50", share: "0.6% each" },
  { place: "51-100", share: "0.292% each" },
];

const standardActivityRows = [
  { tier: "Tier A", share: "50%" },
  { tier: "Tier B", share: "30%" },
  { tier: "Tier C", share: "20%" },
];

const openLeaderboardRows = [
  { place: "1", share: "12%" },
  { place: "2", share: "9%" },
  { place: "3", share: "7%" },
  { place: "4", share: "5.5%" },
  { place: "5", share: "4.5%" },
  { place: "6", share: "4%" },
  { place: "7", share: "3.5%" },
  { place: "8", share: "3%" },
  { place: "9", share: "2.7%" },
  { place: "10", share: "2.4%" },
  { place: "11-25", share: "2.24% each" },
  { place: "26-50", share: "0.512% each" },
];

const matchupRows = [
  {
    lowerBound: 0,
    label: "<20%",
    multiplier: "2.00x",
    interpretation: "Very small bakery attacking far up",
  },
  {
    lowerBound: 20,
    label: "20%+",
    multiplier: "1.70x",
    interpretation: "Still punching up hard",
  },
  {
    lowerBound: 35,
    label: "35%+",
    multiplier: "1.40x",
    interpretation: "Meaningful underdog discount",
  },
  {
    lowerBound: 50,
    label: "50%+",
    multiplier: "1.15x",
    interpretation: "Moderate punch-up",
  },
  {
    lowerBound: 70,
    label: "70%+",
    multiplier: "1.00x",
    interpretation: "Parity starts",
  },
  {
    lowerBound: 130,
    label: "130%+",
    multiplier: "1.00x",
    interpretation: "Parity ends",
  },
  {
    lowerBound: 160,
    label: "160%+",
    multiplier: "1.20x",
    interpretation: "Bullying smaller targets starts costing more",
  },
  {
    lowerBound: 200,
    label: "200%+",
    multiplier: "1.60x",
    interpretation: "Clear overmatch",
  },
  {
    lowerBound: 300,
    label: "300%+",
    multiplier: "2.50x",
    interpretation: "Heavy favorite premium",
  },
  {
    lowerBound: 500,
    label: "500%+",
    multiplier: "4.00x",
    interpretation: "Extremely lopsided matchup",
  },
  {
    lowerBound: 800,
    label: "800%+",
    multiplier: "6.00x",
    interpretation: "Maximum bully premium",
  },
];

const parityRows = [
  {
    lowerBound: 0,
    label: "<20%",
    scaler: "40%",
    interpretation: "Weakest punch-up odds",
  },
  {
    lowerBound: 20,
    label: "20%+",
    scaler: "55%",
    interpretation: "Still discounted",
  },
  {
    lowerBound: 35,
    label: "35%+",
    scaler: "70%",
    interpretation: "Underdog gets more live",
  },
  {
    lowerBound: 50,
    label: "50%+",
    scaler: "85%",
    interpretation: "Near-parity odds",
  },
  {
    lowerBound: 70,
    label: "70%+",
    scaler: "95%",
    interpretation: "Almost full listed chance",
  },
  {
    lowerBound: 100,
    label: "100%+",
    scaler: "100%",
    interpretation: "Full listed rug chance",
  },
];

const matchupBreakpoints = matchupRows.map((row) => ({
  x: row.lowerBound,
  y: Number(row.multiplier.replace("x", "")),
}));

const parityBreakpoints = parityRows.map((row) => ({
  x: row.lowerBound,
  y: Number(row.scaler.replace("%", "")),
}));

const scoreScalerCurve = Array.from({ length: 8 }, (_, day) => ({
  x: day,
  y: (1 + day * 0.05) * 100,
}));

function pickChartTicks(values, maxTicks = 7) {
  const uniqueValues = [...new Set(values)];
  if (uniqueValues.length <= maxTicks) return uniqueValues;

  const lastIndex = uniqueValues.length - 1;
  return Array.from({ length: maxTicks }, (_, index) => {
    const valueIndex = Math.round((index / (maxTicks - 1)) * lastIndex);
    return uniqueValues[valueIndex];
  });
}

const scoreScalerMaxX = Math.max(...scoreScalerCurve.map((point) => point.x));
const scoreScalerMaxY = Math.max(...scoreScalerCurve.map((point) => point.y));
const scoreScalerXTicks = [
  ...new Set(scoreScalerCurve.map((point) => point.x)),
];
const scoreScalerYTicks = [
  ...new Set(scoreScalerCurve.map((point) => point.y)),
];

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

const CONGESTION_WINDOW_SECONDS = 1800;
const CONGESTION_EXPONENT = 3;
const DEFAULT_SEASON4_SNAPSHOT = {
  seasonStarted: false,
  cookiesBaked: 500000n,
};

const congestionCurve = Array.from({ length: 31 }, (_, minute) => {
  const seconds = minute * 60;
  const extraCostMultiplier =
    1 - (seconds / CONGESTION_WINDOW_SECONDS) ** CONGESTION_EXPONENT;
  return { x: minute, y: Math.max(0, extraCostMultiplier) * 100 };
});

const actions = [
  { name: "Ad Campaign", baseCost: 0.28, type: "boost" },
  { name: "Secret Recipe", baseCost: 0.7, type: "boost" },
  { name: "Chef's Help", baseCost: 1.35, type: "boost" },
  { name: "Cleanup Crew", baseCost: 0.6, type: "defense" },
  { name: "Recipe Sabotage", baseCost: 0.5, type: "rug" },
  { name: "Supplier Strike", baseCost: 0.85, type: "rug" },
  { name: "Kitchen Fire", baseCost: 1.05, type: "rug" },
];

const inputStyle = {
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
};

const boostActions = actions.filter((action) => action.type === "boost");
const rugActions = actions.filter((action) => action.type === "rug");
const boostPalette = ["#35b0e4", "#1d4ed8", "#f59e0b"];
const rugMultiplierRange = {
  min: matchupRows[0],
  max: matchupRows[matchupRows.length - 1],
};

const MAX_SUPPLY = 20000000;

export default function Season4({ activeSection }) {
  return (
    <>
      {activeSection === "s4-overview" && (
        <>
          <SectionTitle>Overview</SectionTitle>
          <P>
            Season 4 introduces a two-division format. When a player creates a
            bakery, they must choose between <strong>Standard</strong> and{" "}
            <strong>Open</strong>. The choice decides both the bake-rate cap and
            the payout bucket that bakery will compete for.
          </P>
          <P>
            Leaderboards are also moving from raw baked cookies to{" "}
            <strong>score</strong>. Score is calculated as baked cookies
            multiplied by a daily score scaler, and that scaler rises linearly
            by 5% each day. Earlier cookies still matter, but later cookies are
            worth more score per unit.
          </P>
          <P>
            Rugging remains supply-scaled and congestion-aware, but the matchup
            and parity curves are changing substantially. Severe punch-ups still
            get cost relief, while severe bully matchups now pay much heavier
            premiums and parity recovers more gradually.
          </P>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <StatCard
              label="Standard Cap"
              value="1 / 20"
              sub="bake tx per 20 blocks"
            />
            <StatCard label="Open Cap" value="1 / 1" sub="bake tx per block" />
            <StatCard
              label="Score Growth"
              value="+5%"
              sub="per day, linearly"
            />
            <StatCard label="Divisions" value="2" sub="Standard and Open" />
          </div>
          <SubTitle>Changelog</SubTitle>
          <Changelog entries={changelog} />
        </>
      )}

      {activeSection === "s4-payouts" && (
        <>
          <SectionTitle>Divisions, Payouts & Score</SectionTitle>

          <SubTitle>Prize Pool Split</SubTitle>
          <P>
            Season 4 splits the total prize pool into three visible buckets:
            <strong> 25%</strong> for the Standard leaderboard,
            <strong> 35%</strong> for Standard activity, and{" "}
            <strong>40%</strong> for the Open leaderboard.
          </P>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 12,
              marginBottom: 20,
            }}
          >
            {[
              {
                label: "Standard Leaderboard",
                value: "25%",
                detail: "Score-based placements in Standard division",
                background:
                  "linear-gradient(135deg, rgba(53,176,228,0.14), rgba(53,176,228,0.03))",
                border: "#9cdaf3",
                valueColor: "#1b96ca",
              },
              {
                label: "Standard Activity",
                value: "35%",
                detail: "Tiered activity payout for Standard bakeries",
                background:
                  "linear-gradient(135deg, rgba(220,131,96,0.16), rgba(220,131,96,0.04))",
                border: "#efb59e",
                valueColor: "#c16f4c",
              },
              {
                label: "Open Leaderboard",
                value: "40%",
                detail: "Score-based placements in Open division",
                background:
                  "linear-gradient(135deg, rgba(229,113,154,0.16), rgba(229,113,154,0.04))",
                border: "#f2b4ca",
                valueColor: "#c75180",
              },
            ].map((bucket) => (
              <div
                key={bucket.label}
                style={{
                  background: bucket.background,
                  border: `1px solid ${bucket.border}`,
                  borderRadius: "18px",
                  padding: "18px 18px 16px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: 12,
                    marginBottom: 10,
                  }}
                >
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: 700,
                      color: "#484646",
                    }}
                  >
                    {bucket.label}
                  </div>
                  <div
                    style={{
                      fontSize: "28px",
                      fontWeight: 800,
                      lineHeight: 1,
                      color: bucket.valueColor,
                    }}
                  >
                    {bucket.value}
                  </div>
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "#7a726b",
                    lineHeight: 1.5,
                  }}
                >
                  {bucket.detail}
                </div>
              </div>
            ))}
          </div>

          <SubTitle>Division Rules</SubTitle>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Division</Th>
                <Th>Bake Rate Cap</Th>
                <Th>Payout Bucket</Th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <Td highlight>Standard</Td>
                <Td>1 bake transaction per 20 blocks</Td>
                <Td>25% leaderboard + 35% activity</Td>
              </tr>
              <tr>
                <Td highlight>Open</Td>
                <Td>1 bake transaction per block</Td>
                <Td>40% leaderboard only</Td>
              </tr>
            </tbody>
          </TableWrapper>

          <SubTitle>Score Formula</SubTitle>
          <P>
            Final ranking is based on <strong>score</strong>, not raw cookie
            balance or raw baked cookies.
          </P>
          <Code>
            <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
              {`score = cookiesBaked * scoreScaler

scoreScaler(day) = 1 + (0.05 * day)`}
            </pre>
          </Code>
          <P>
            The score scaler increases linearly over time. Day 0 cookies are
            worth 1.00x score, Day 1 cookies are worth 1.05x score, Day 2
            cookies are worth 1.10x score, and so on.
          </P>
          <MechanicCurveChart
            title="Score Scaler Over Time"
            subtitle="Every extra day adds another 5% score per baked cookie"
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

          <SubTitle>Standard Leaderboard Payout</SubTitle>
          <P>
            The Standard leaderboard receives 25% of the total prize pool. The
            rows below describe how that Standard leaderboard bucket is divided.
          </P>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Place</Th>
                <Th align="right">Share of Standard Leaderboard Bucket</Th>
              </tr>
            </thead>
            <tbody>
              {standardLeaderboardRows.map((row) => (
                <tr key={row.place}>
                  <Td highlight>{row.place}</Td>
                  <Td align="right">{row.share}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>

          <SubTitle>Standard Activity Payout</SubTitle>
          <P>
            Standard activity receives 35% of the total prize pool. Qualified
            Standard bakeries are grouped into three activity tiers.
          </P>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Tier</Th>
                <Th align="right">Share of Standard Activity Bucket</Th>
              </tr>
            </thead>
            <tbody>
              {standardActivityRows.map((row) => (
                <tr key={row.tier}>
                  <Td highlight>{row.tier}</Td>
                  <Td align="right">{row.share}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>

          <SubTitle>Open Leaderboard Payout</SubTitle>
          <P>
            The Open leaderboard receives 40% of the total prize pool. The rows
            below describe how that Open leaderboard bucket is divided.
          </P>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Place</Th>
                <Th align="right">Share of Open Leaderboard Bucket</Th>
              </tr>
            </thead>
            <tbody>
              {openLeaderboardRows.map((row) => (
                <tr key={row.place}>
                  <Td highlight>{row.place}</Td>
                  <Td align="right">{row.share}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrapper>

          <Callout type="info" title="Division Scope">
            Standard and Open are separate competitive environments. A bakery's
            creation-time division decides which leaderboard and payout bucket
            it competes in.
          </Callout>
        </>
      )}

      {activeSection === "s4-combat" && (
        <>
          <SectionTitle>Rugs, Parity & Caps</SectionTitle>

          <SubTitle>Rug Matchup Multiplier</SubTitle>
          <P>
            Matchup multiplier changes <strong>rug cost</strong>. In Season 4,
            deep punch-ups still receive a discount relative to bully matchups,
            but the entire curve is shifted upward. Costs are now cheapest at
            2.00x and climb as high as 6.00x for extreme bully setups.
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
            points={matchupBreakpoints.map((row) => ({
              x: row.x,
              y: row.y * 100,
            }))}
            formatX={(value) => `${value}%`}
            formatY={(value) => `${(value / 100).toFixed(2)}x`}
          />

          <SubTitle>Rug Parity Scaling</SubTitle>
          <P>
            Parity scaling changes <strong>rug chance to land</strong>. Season 4
            softens the penalty curve compared with previous underdog-only
            models. Very weak attackers still lose substantial odds, but chance
            now ramps back to full more gradually between 20% and 100% relative
            strength.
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
            The calculator still includes congestion cooldown as a separate rug
            cost premium. It starts at +100% immediately after a rug expires and
            decays to zero across 30 minutes.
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

          <Callout type="warning" title="Cost vs Chance">
            Matchup multiplier affects rug cost. Parity scaling affects rug hit
            chance. Congestion adds another temporary rug cost premium on top.
          </Callout>
        </>
      )}

      {activeSection === "s4-calculator" && (
        <CostCalculator
          defaultCookiesBaked={DEFAULT_SEASON4_SNAPSHOT.cookiesBaked}
          seasonStarted={DEFAULT_SEASON4_SNAPSHOT.seasonStarted}
        />
      )}
    </>
  );
}

function getSupplyMultiplier(totalCookies) {
  return Math.max(10, totalCookies / 10000);
}

function getCongestionMultiplier(minutesSinceLastRug) {
  const seconds = Math.max(
    0,
    Math.min(CONGESTION_WINDOW_SECONDS, minutesSinceLastRug * 60),
  );
  return 1 + (1 - (seconds / CONGESTION_WINDOW_SECONDS) ** CONGESTION_EXPONENT);
}

function getBreakpointValue(relativeStrengthPercent, rows) {
  let current = rows[0];
  for (const row of rows) {
    if (relativeStrengthPercent >= row.lowerBound) {
      current = row;
    } else {
      break;
    }
  }
  return current;
}

function getMatchupMultiplierFromRelativeStrength(relativeStrengthPercent) {
  const row = getBreakpointValue(relativeStrengthPercent, matchupRows);
  return Number(row.multiplier.replace("x", ""));
}

function getParityScalerFromRelativeStrength(relativeStrengthPercent) {
  const row = getBreakpointValue(relativeStrengthPercent, parityRows);
  return Number(row.scaler.replace("%", "")) / 100;
}

function getActionCost(
  action,
  totalCookies,
  matchupMultiplier = 1,
  minutesSinceLastRug = 30,
) {
  const supplyMultiplier = getSupplyMultiplier(totalCookies);
  if (action.type !== "rug") {
    return action.baseCost * supplyMultiplier;
  }

  return (
    action.baseCost *
    supplyMultiplier *
    matchupMultiplier *
    getCongestionMultiplier(minutesSinceLastRug)
  );
}

function formatCookieCost(value) {
  if (value < 100) return value.toFixed(2);
  if (value < 1000) return value.toFixed(1);
  return Math.round(value).toLocaleString();
}

function formatCompactNumber(value) {
  const numericValue = typeof value === "bigint" ? toSafeNumber(value) : value;
  if (numericValue >= 1000000)
    return `${(numericValue / 1000000).toFixed(numericValue % 1000000 === 0 ? 0 : 1)}M`;
  if (numericValue >= 1000)
    return `${(numericValue / 1000).toFixed(numericValue % 1000 === 0 ? 0 : 1)}k`;
  return `${Math.round(numericValue)}`;
}

function clampSupply(value) {
  return Math.max(0, Math.min(MAX_SUPPLY, value));
}

function getChartMax(currentCookies) {
  const padded =
    Math.ceil(Math.max(1000000, currentCookies * 1.2) / 100000) * 100000;
  return Math.min(MAX_SUPPLY, Math.max(1000000, padded));
}

function getMatchupColor(multiplier) {
  if (multiplier > 2.5) return "#7a1f47";
  if (multiplier > 1) return "#c03d6d";
  return "#5f5f5f";
}

function toSafeNumber(value) {
  const maxSafeInteger = BigInt(Number.MAX_SAFE_INTEGER);
  return Number(value > maxSafeInteger ? maxSafeInteger : value);
}

function CostCalculator({ defaultCookiesBaked, seasonStarted }) {
  const [customSupply, setCustomSupply] = useState(null);
  const [relativeStrength, setRelativeStrength] = useState(100);
  const [minutesSinceLastRug, setMinutesSinceLastRug] = useState(30);
  const [division, setDivision] = useState("standard");

  const supply = clampSupply(customSupply ?? toSafeNumber(defaultCookiesBaked));
  const chartMax = getChartMax(supply);
  const matchup = getMatchupMultiplierFromRelativeStrength(relativeStrength);
  const parityScaler = getParityScalerFromRelativeStrength(relativeStrength);
  const congestionMultiplier = getCongestionMultiplier(minutesSinceLastRug);
  const bakeCapLabel =
    division === "standard" ? "1 bake tx / 20 blocks" : "1 bake tx / block";

  return (
    <>
      <SectionTitle>Cost Calculator</SectionTitle>
      <P>
        This calculator estimates Season 4 action pricing using the published
        supply floor, the new rug matchup curve, the new parity curve, and the
        existing congestion premium. Division selection is shown as context for
        the bake-rate cap, but it does not change action cost directly.
      </P>
      {seasonStarted && (
        <P>
          Current live default:{" "}
          <strong>{formatCompactNumber(defaultCookiesBaked)}</strong> total
          cookies baked.
        </P>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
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
            Total Cookies Supply
          </label>
          <input
            type="number"
            value={supply}
            onChange={(e) =>
              setCustomSupply(clampSupply(Number(e.target.value)))
            }
            style={inputStyle}
          />
          <input
            type="range"
            min="0"
            max={MAX_SUPPLY}
            step="10000"
            value={Math.min(supply, MAX_SUPPLY)}
            onChange={(e) =>
              setCustomSupply(clampSupply(Number(e.target.value)))
            }
            style={{ width: "100%", marginTop: 12, accentColor: "#35b0e4" }}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 6,
              fontSize: "12px",
              color: "#9a918a",
            }}
          >
            <span>0</span>
            <span>10x floor ends at 100k</span>
            <span>{formatCompactNumber(MAX_SUPPLY)}</span>
          </div>
        </div>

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
            Attacker Strength vs Target
          </label>
          <input
            type="number"
            value={relativeStrength}
            min="0"
            max="1000"
            step="1"
            onChange={(e) =>
              setRelativeStrength(
                Math.max(0, Math.min(1000, Number(e.target.value))),
              )
            }
            style={inputStyle}
          />
          <div
            style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}
          >
            {[20, 35, 50, 70, 100, 130, 160, 200, 300, 500, 800].map(
              (value) => (
                <button
                  key={value}
                  onClick={() => setRelativeStrength(value)}
                  style={{
                    padding: "4px 10px",
                    border: "1px solid",
                    borderColor:
                      relativeStrength === value ? "#e5719a" : "#e8e4e0",
                    borderRadius: "70px",
                    background:
                      relativeStrength === value ? "#fce7ef" : "#ffffff",
                    color: relativeStrength === value ? "#c03d6d" : "#7a726b",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  {value}%
                </button>
              ),
            )}
          </div>
          <input
            type="range"
            min="0"
            max="1000"
            step="5"
            value={relativeStrength}
            onChange={(e) => setRelativeStrength(Number(e.target.value))}
            style={{ width: "100%", marginTop: 12, accentColor: "#e5719a" }}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 6,
              fontSize: "12px",
              color: "#9a918a",
            }}
          >
            <span>0%</span>
            <span>Attacker strength as % of target</span>
            <span>1000%</span>
          </div>
        </div>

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
            Minutes Since Last Rug
          </label>
          <input
            type="number"
            value={minutesSinceLastRug}
            min="0"
            max="30"
            step="1"
            onChange={(e) =>
              setMinutesSinceLastRug(
                Math.max(0, Math.min(30, Number(e.target.value))),
              )
            }
            style={inputStyle}
          />
          <input
            type="range"
            min="0"
            max="30"
            step="1"
            value={minutesSinceLastRug}
            onChange={(e) => setMinutesSinceLastRug(Number(e.target.value))}
            style={{ width: "100%", marginTop: 12, accentColor: "#f59e0b" }}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 6,
              fontSize: "12px",
              color: "#9a918a",
            }}
          >
            <span>0m</span>
            <span>Congestion premium fades by 30m</span>
            <span>30m</span>
          </div>
        </div>
      </div>

      <div
        style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 24 }}
      >
        <StatCard
          label="Supply Multiplier"
          value={`${getSupplyMultiplier(supply).toFixed(1)}×`}
          sub={supply < 100000 ? "floor active" : "scaling live"}
        />
        <StatCard label="Boost Floor" value="10× base" sub="until 100k baked" />
        <StatCard
          label="Relative Strength"
          value={`${relativeStrength.toFixed(0)}%`}
          sub="attacker vs target"
        />
        <StatCard
          label="Rug Matchup"
          value={`${matchup.toFixed(2)}×`}
          sub="derived cost multiplier"
        />
        <StatCard
          label="Parity Chance"
          value={`${(parityScaler * 100).toFixed(0)}%`}
          sub="derived hit-rate scaler"
        />
        <StatCard
          label="Congestion"
          value={`${congestionMultiplier.toFixed(2)}×`}
          sub={`${minutesSinceLastRug}m since last rug`}
        />
      </div>

      <SubTitle>Boost Price Growth</SubTitle>
      <P>
        Boost prices still follow the same supply curve. They sit at the 10x
        base-cost floor until total cookies reach 100,000, then rise linearly
        with supply.
      </P>
      <PriceChart
        lines={boostActions.map((action, index) => ({
          label: action.name,
          color: boostPalette[index % boostPalette.length],
          valueAt: (cookies) => getActionCost(action, cookies),
          currentValue: getActionCost(action, supply),
        }))}
        currentX={supply}
        maxX={chartMax}
      />

      <SubTitle>Rug Price Growth</SubTitle>
      <P>
        Rug costs below use the selected relative-strength matchup point plus
        the selected congestion state. The shaded range shows the full Season 4
        matchup envelope from 2.00x up to 6.00x.
      </P>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        {rugActions.map((action) => (
          <div
            key={action.name}
            style={{
              background: "#ffffff",
              border: "1px solid #e8e4e0",
              borderRadius: "18px",
              padding: "16px 16px 12px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                marginBottom: 8,
              }}
            >
              <div
                style={{ fontSize: "15px", fontWeight: 700, color: "#484646" }}
              >
                {action.name}
              </div>
              <Badge variant="danger">rug</Badge>
            </div>
            <div
              style={{ fontSize: "12px", color: "#9a918a", marginBottom: 12 }}
            >
              Base cost {action.baseCost.toFixed(2)}. Current selected price:{" "}
              {formatCookieCost(
                getActionCost(action, supply, matchup, minutesSinceLastRug),
              )}{" "}
              cookies at {relativeStrength.toFixed(0)}% strength,{" "}
              {matchup.toFixed(2)}× matchup, and{" "}
              {congestionMultiplier.toFixed(2)}× congestion.
            </div>
            <PriceChart
              area={{
                label: "Possible range",
                color: "#e5719a",
                lowLabel: rugMultiplierRange.min.multiplier,
                highLabel: rugMultiplierRange.max.multiplier,
                lowAt: (cookies) =>
                  getActionCost(
                    action,
                    cookies,
                    Number(rugMultiplierRange.min.multiplier.replace("x", "")),
                    minutesSinceLastRug,
                  ),
                highAt: (cookies) =>
                  getActionCost(
                    action,
                    cookies,
                    Number(rugMultiplierRange.max.multiplier.replace("x", "")),
                    minutesSinceLastRug,
                  ),
                currentLow: getActionCost(
                  action,
                  supply,
                  Number(rugMultiplierRange.min.multiplier.replace("x", "")),
                  minutesSinceLastRug,
                ),
                currentHigh: getActionCost(
                  action,
                  supply,
                  Number(rugMultiplierRange.max.multiplier.replace("x", "")),
                  minutesSinceLastRug,
                ),
              }}
              lines={[
                {
                  label: `Selected ${relativeStrength.toFixed(0)}%`,
                  color: getMatchupColor(matchup),
                  valueAt: (cookies) =>
                    getActionCost(
                      action,
                      cookies,
                      matchup,
                      minutesSinceLastRug,
                    ),
                  currentValue: getActionCost(
                    action,
                    supply,
                    matchup,
                    minutesSinceLastRug,
                  ),
                },
              ]}
              currentX={supply}
              maxX={chartMax}
              compact
            />
          </div>
        ))}
      </div>

      <TableWrapper>
        <thead>
          <tr>
            <Th>Action</Th>
            <Th align="right">Base Cost</Th>
            <Th align="right">Multiplier</Th>
            <Th align="right">Actual Cost</Th>
          </tr>
        </thead>
        <tbody>
          {actions.map((action) => {
            const cost = getActionCost(
              action,
              supply,
              matchup,
              minutesSinceLastRug,
            );
            return (
              <tr key={action.name}>
                <Td highlight>{action.name}</Td>
                <Td align="right">{action.baseCost.toFixed(2)}</Td>
                <Td align="right">
                  {action.type === "rug" ? (
                    <span style={{ color: getMatchupColor(matchup) }}>
                      {(matchup * congestionMultiplier).toFixed(2)}×
                    </span>
                  ) : (
                    <span style={{ color: "#9a918a" }}>-</span>
                  )}
                </Td>
                <Td align="right" highlight>
                  {formatCookieCost(cost)} cookies
                </Td>
              </tr>
            );
          })}
        </tbody>
      </TableWrapper>

      <Callout type="info" title="How to read this">
        Boost prices use the supply floor and supply scaling only. Rug prices
        use supply, the Season 4 matchup curve, and the congestion premium.
        Parity scaling affects chance to land, not cost.
      </Callout>

      <Callout type="warning" title="Division Context">
        Standard and Open change the bake-rate cap and the payout environment.
        They do not directly alter action cost in this calculator.
      </Callout>
    </>
  );
}

function PriceChart({ lines, currentX, maxX, compact = false, area }) {
  const width = 640;
  const height = compact ? 250 : 320;
  const padding = { top: 20, right: 20, bottom: 50, left: 62 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const sampleCount = 40;

  const values = [];
  for (let index = 0; index <= sampleCount; index += 1) {
    const x = (maxX * index) / sampleCount;
    for (const line of lines) values.push(line.valueAt(x));
    if (area) values.push(area.lowAt(x), area.highAt(x));
  }
  const currentAreaValues = area ? [area.currentLow, area.currentHigh] : [];
  const maxValue = Math.max(
    ...values,
    ...lines.map((line) => line.currentValue),
    ...currentAreaValues,
  );
  const yMax = maxValue === 0 ? 1 : maxValue * 1.08;

  const getX = (value) => padding.left + (value / maxX) * plotWidth;
  const getY = (value) =>
    padding.top + plotHeight - (value / yMax) * plotHeight;
  const xTicks = [0, maxX * 0.25, maxX * 0.5, maxX * 0.75, maxX];
  const yTicks = [0, yMax * 0.25, yMax * 0.5, yMax * 0.75, yMax];
  const floorThreshold = Math.min(100000, maxX);
  const buildPath = (valueAt) =>
    Array.from({ length: sampleCount + 1 }, (_, index) => {
      const x = (maxX * index) / sampleCount;
      const command = index === 0 ? "M" : "L";
      return `${command} ${getX(x).toFixed(2)} ${getY(valueAt(x)).toFixed(2)}`;
    }).join(" ");

  const areaPath = area
    ? [
        buildPath(area.lowAt),
        ...Array.from({ length: sampleCount + 1 }, (_, index) => {
          const reverseIndex = sampleCount - index;
          const x = (maxX * reverseIndex) / sampleCount;
          return `L ${getX(x).toFixed(2)} ${getY(area.highAt(x)).toFixed(2)}`;
        }),
        "Z",
      ].join(" ")
    : null;

  return (
    <div
      style={{
        background: "#ffffff",
        border: compact ? "none" : "1px solid #e8e4e0",
        borderRadius: compact ? 0 : "18px",
        padding: compact ? 0 : "16px 16px 12px",
        marginBottom: compact ? 0 : 24,
        boxShadow: compact ? "none" : "0 2px 8px rgba(0,0,0,0.04)",
      }}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: "100%", height: "auto", display: "block" }}
        role="img"
        aria-label="Action price chart"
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
              {formatCompactNumber(tick)}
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
              {formatCompactNumber(tick)}
            </text>
          </g>
        ))}

        <line
          x1={getX(floorThreshold)}
          x2={getX(floorThreshold)}
          y1={padding.top}
          y2={height - padding.bottom}
          stroke="#f59e0b"
          strokeWidth="2"
          strokeDasharray="6 6"
        />
        <text
          x={Math.min(getX(floorThreshold) + 8, width - padding.right - 36)}
          y={padding.top + 14}
          fontSize="11"
          fill="#92400e"
          fontFamily="inherit"
        >
          100k floor
        </text>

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
        <line
          x1={getX(currentX)}
          x2={getX(currentX)}
          y1={padding.top}
          y2={height - padding.bottom}
          stroke="#b2aaa3"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />

        {area && (
          <>
            <path d={areaPath} fill={area.color} fillOpacity="0.16" />
            <path
              d={buildPath(area.lowAt)}
              fill="none"
              stroke={area.color}
              strokeOpacity="0.65"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <path
              d={buildPath(area.highAt)}
              fill="none"
              stroke={area.color}
              strokeOpacity="0.65"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
          </>
        )}

        {lines.map((line) => (
          <path
            key={line.label}
            d={buildPath(line.valueAt)}
            fill="none"
            stroke={line.color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

        {lines.map((line) => (
          <circle
            key={`${line.label}-dot`}
            cx={getX(currentX)}
            cy={getY(line.currentValue)}
            r="4.5"
            fill={line.color}
            stroke="#ffffff"
            strokeWidth="2"
          />
        ))}
      </svg>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          justifyContent: "space-between",
          marginTop: 8,
        }}
      >
        <div style={{ fontSize: "12px", color: "#9a918a" }}>
          X axis: total cookies supply
        </div>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          {area && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: "12px",
                color: "#5f5f5f",
              }}
            >
              <span
                style={{
                  width: 16,
                  height: 10,
                  background: area.color,
                  opacity: 0.18,
                  borderRadius: 999,
                }}
              />
              {area.label} ({area.lowLabel} to {area.highLabel})
            </div>
          )}
          {lines.map((line) => (
            <div
              key={line.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: "12px",
                color: "#5f5f5f",
              }}
            >
              <span
                style={{
                  width: 16,
                  height: 3,
                  background: line.color,
                  borderRadius: 999,
                }}
              />
              {line.label}
            </div>
          ))}
        </div>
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
