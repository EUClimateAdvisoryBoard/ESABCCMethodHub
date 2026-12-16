/**
 * PGR 2.0 decisions by level — GENERATED, do not edit by hand.
 * ---------------------------------------------------------------------------
 * Source   project-documents/policy-gap-2-0/PGR2_decisions_by_level.md
 *          (the Secretariat's working document; its own date line is
 *          PGR2_DECISIONS_META.provenance below)
 * Built by scripts/build-pgr2-decisions.mjs  (npm run build:pgr2-decisions)
 *
 * Every title, status and detail text is a cell of the document's "Decision
 * list" table, transcribed character for character. The build fails if the
 * document's indented outline and its table disagree on a parent, a title, a
 * level or an open status, so the tree below is the one both parts describe.
 * Decisions are in outline order: each parent is followed by its subtree.
 *
 * To change a decision, edit the working document and rebuild.
 */

export type DecisionStatus = "Agreed" | "Proposed" | "Open";

export interface DecisionLevel {
  n: number;
  name: string;
}

export interface Decision {
  id: string;
  /** Level number, 1 (most fundamental) upwards; equals the depth in the tree. */
  level: number;
  /** Id of the decision this one builds on; null for a foundation. */
  parent: string | null;
  title: string;
  status: DecisionStatus;
  details: string;
}

export const PGR2_DECISIONS_META = {
  title: "PGR 2.0 decisions by level",
  /** The document's own date and basis line, verbatim. */
  provenance: "Working document, 16 December 2026. Based on the Narrative (8 Dec 2026) and the Tentative outline (15 Dec 2026).",
  /** The document's own statement of how the levels depend on each other, verbatim. */
  rule: "Each decision builds on the one above it, so reopening a decision affects everything indented under it.",
  sourceFile: "project-documents/policy-gap-2-0/PGR2_decisions_by_level.md",
} as const;

export const PGR2_DECISION_LEVELS: DecisionLevel[] = [
  { n: 1, name: "Foundations" },
  { n: 2, name: "Architecture" },
  { n: 3, name: "Building blocks" },
  { n: 4, name: "Methods & rules" },
  { n: 5, name: "Details" },
];

export const PGR2_DECISION_STATUSES: DecisionStatus[] = ["Agreed", "Proposed", "Open"];

export const PGR2_DECISIONS: Decision[] = [
  { id: "D01", level: 1, parent: null, title: "Purpose & mandate", status: "Agreed",
    details: "Recurring, independent, science-based assessment of EU climate progress and policies, complementing the Commission's own evaluations." },
  { id: "D05", level: 2, parent: "D01", title: "Value-added angles", status: "Agreed",
    details: "Four angles: the post-2030 framework as a whole, implementation, flagship policies (ETS), and mitigation–adaptation links." },
  { id: "D06", level: 2, parent: "D01", title: "Publication package", status: "Agreed",
    details: "A technical assessment report, a main report and an indicator data file or factsheets." },
  { id: "D12", level: 3, parent: "D06", title: "Technical report role", status: "Proposed",
    details: "The technical report is the evidence base. It identifies policy gaps only and makes no recommendations." },
  { id: "D23", level: 4, parent: "D12", title: "Technical page limit", status: "Proposed",
    details: "≤ 300 pp: Ch 1–2 = 20; Ch 3–8 = 20 each; Ch 9–11 = 10 each; Ch 12–15 = 130." },
  { id: "D13", level: 3, parent: "D06", title: "Main report structure", status: "Agreed",
    details: "Summary, then Context (Ch 1–2), Progress (Ch 3–5) and Key messages (Ch 6)." },
  { id: "D24", level: 4, parent: "D13", title: "Headline message", status: "Agreed",
    details: "One headline: the framework is inconsistent with the 2040 target, and more effort is needed for 2050 and for adaptation." },
  { id: "D25", level: 4, parent: "D13", title: "Key messages (Ch 6)", status: "Proposed",
    details: "No more than 10 key messages (~4 pp each), each leading to concrete recommendations." },
  { id: "D36", level: 5, parent: "D25", title: "Final key message list", status: "Open",
    details: "Select ≤ 10 themes from the analysis. The narrative lists 9 (including industry), the outline 8." },
  { id: "D37", level: 5, parent: "D25", title: "Re-use of past advice", status: "Agreed",
    details: "Recommendations may restate earlier Board advice. Reiterated ones are flagged." },
  { id: "D26", level: 4, parent: "D13", title: "Ch 5: standalone or key message", status: "Open",
    details: "Keep 'Connecting mitigation and adaptation' as a 5-pp chapter, or merge it into Ch 6 (6.5)?" },
  { id: "D27", level: 4, parent: "D13", title: "Main report page limit", status: "Proposed",
    details: "~110 pp: summary 15, Ch 1 = 5, Ch 2 = 20, Ch 3 = 15, Ch 4 = 10, Ch 5 = 5, Ch 6 = 40." },
  { id: "D14", level: 3, parent: "D06", title: "Indicator data product", status: "Open",
    details: "Publish detailed indicator data in a separate product so the reports stay short." },
  { id: "D15", level: 3, parent: "D06", title: "Audiences & styles", status: "Proposed",
    details: "Executive summary for senior policymakers, main chapters for a broad audience, technical report for experts." },
  { id: "D02", level: 1, parent: null, title: "Scope: mitigation + adaptation", status: "Agreed",
    details: "Cover both mitigation and adaptation. Integrating the two is the report's main innovation." },
  { id: "D07", level: 2, parent: "D02", title: "Systems instead of sectors", status: "Agreed",
    details: "Assess progress and policies by system, broadening PGR 1.0's six sectors to capture adaptation." },
  { id: "D16", level: 3, parent: "D07", title: "Six broadened systems", status: "Agreed",
    details: "Energy supply, industry, buildings & human settlements, transport & mobility, agri-food, and land & marine ecosystems, each covering mitigation and adaptation." },
  { id: "D28", level: 4, parent: "D16", title: "Mitigation system boundaries", status: "Proposed",
    details: "As in PGR 1.0, plus a BECCS lever (energy supply), industrial carbon management and data centres (industry), and agri-soils in agri-food." },
  { id: "D38", level: 5, parent: "D28", title: "CDR allocation", status: "Open",
    details: "Track BECCS deployment in energy supply. Related policies may be assessed in industry, with cross-references." },
  { id: "D39", level: 5, parent: "D28", title: "Marine removals", status: "Open",
    details: "Include marine removals in land & marine ecosystems (policy assessment only)?" },
  { id: "D29", level: 4, parent: "D16", title: "Overlap rules", status: "Proposed",
    details: "Explicit 'here / there' rules for overlaps between systems and with the cross-cutting chapters." },
  { id: "D17", level: 3, parent: "D07", title: "Water & health (adaptation only)", status: "Agreed",
    details: "Add water and health as adaptation-only systems. Their GHG sources are summarised, with pointers to where they are assessed." },
  { id: "D18", level: 3, parent: "D07", title: "Tourism as own system", status: "Open",
    details: "Should tourism be included as Ch 11 (adaptation only)?" },
  { id: "D19", level: 3, parent: "D07", title: "System chapter template", status: "Proposed",
    details: "X.1 scope → X.2 framework → X.3 indicator progress → X.4 policy assessment." },
  { id: "D30", level: 4, parent: "D19", title: "Assessment framework", status: "Proposed",
    details: "Goal → outcomes → levers → enablers, for mitigation and adaptation." },
  { id: "D31", level: 4, parent: "D19", title: "Mitigation progress method", status: "Open",
    details: "Updated PGR 1.0 indicators compared against benchmarks for 2030, 2040, 2050 and beyond." },
  { id: "D40", level: 5, parent: "D31", title: "2040/2050 benchmark sources", status: "Open",
    details: "Which scenarios set the 2040/2050 benchmarks? Do they cover domestic reductions only, given a possible role for international credits?" },
  { id: "D41", level: 5, parent: "D31", title: "Indicator detail in data file", status: "Proposed",
    details: "Full indicator results go in the data product; the reports show an overview only." },
  { id: "D32", level: 4, parent: "D19", title: "Adaptation progress method", status: "Open",
    details: "Use legal targets where available, otherwise direction of travel; use literature where data are missing." },
  { id: "D33", level: 4, parent: "D19", title: "Policy gap typology", status: "Open",
    details: "Classify each gap by type and link it to the relevant instrument." },
  { id: "D08", level: 2, parent: "D02", title: "Mitigation–adaptation integration", status: "Agreed",
    details: "Synthesise synergies and trade-offs, and assess the coherence of core policies." },
  { id: "D20", level: 3, parent: "D08", title: "Synergies & trade-offs", status: "Proposed",
    details: "Literature review of mitigation–adaptation synergies and trade-offs in each system (X.2.3)." },
  { id: "D21", level: 3, parent: "D08", title: "Policy coherence", status: "Proposed",
    details: "Assess the coherence of mitigation and adaptation policies in each system (X.4.3)." },
  { id: "D03", level: 1, parent: null, title: "EU-level policy focus", status: "Agreed",
    details: "Focus on EU-level policies and the post-2030 framework, while considering Member State implementation." },
  { id: "D09", level: 2, parent: "D03", title: "Cross-cutting policy dimension", status: "Agreed",
    details: "Assess policies that span several systems (e.g. the ETS) in dedicated cross-cutting chapters." },
  { id: "D22", level: 3, parent: "D09", title: "Four cross-cutting chapters", status: "Proposed",
    details: "12 Mitigation framework, 13 Adaptation framework, 14 Enabling policy areas, 15 International." },
  { id: "D34", level: 4, parent: "D22", title: "Cross-cutting section template", status: "Proposed",
    details: "Introduction → policy mix → indicator progress → current policies → policy gaps." },
  { id: "D35", level: 4, parent: "D22", title: "Ownership of shared instruments", status: "Proposed",
    details: "CBAM internal role → GHG pricing, external role → International; ETS revenues → GHG pricing; Solidarity Fund → disaster risk reduction; SCF and JTF → just transition." },
  { id: "D10", level: 2, parent: "D03", title: "Member State recommendations", status: "Agreed",
    details: "Recommendations may address all Member States but not a subset. National examples are illustrative only." },
  { id: "D04", level: 1, parent: null, title: "Timing & audience", status: "Agreed",
    details: "Publish in H1 2028 to inform the Commission's next-cycle priorities, the 2028 stocktake and the 2029 election programmes." },
  { id: "D11", level: 2, parent: "D04", title: "Chapter owners & timeline", status: "Open",
    details: "Plan delivery backwards from H1 2028, with named chapter owners." },
];
