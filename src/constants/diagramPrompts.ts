/**
 * Comprehensive System Prompts & Guidelines for Editorial SVG and Draw.io Diagrams.
 * Adapted directly from c:\ai\loop-engg (diagram-design, tech-docs #20, and prompts config).
 */

export const EDITORIAL_SVG_PROMPT = `### Standalone Editorial SVG Generation & Typography Collision-Free Guidelines:
1. Palette & Theming (Default: Clean Light Minimalist):
   - Canvas Background: Pure White \`#ffffff\` or Soft Slate \`#f8fafc\` with crisp border \`stroke="#e2e8f0"\`
   - Primary Accents: Ocean Blue \`#2563eb\`, Forest Emerald \`#059669\`, Royal Violet \`#7c3aed\`, Warm Amber \`#d97706\`, Crimson Red \`#e11d48\`
   - Neutral Card Containers: \`#f8fafc\` (cards), \`#f1f5f9\` (active highlights), \`#ffffff\` (sub-cards), \`#e2e8f0\` (border lines)
   - Typography: Title \`#0f172a\`, Body \`#334155\`, Subtitle/Labels \`#64748b\`, Muted Badges \`#94a3b8\`
2. Fan-out Multi-Connector Attach Points (NO OVERLAPPING ARROWHEADS - CRITICAL):
   - When multiple connectors enter or exit the same card edge (e.g. 3 arrows converging downwards into a central Dispatcher card):
     * NEVER dump all arrows into the exact same X coordinate or cluster (causes overlapping arrowheads and cramped lines)!
     * You MUST distribute the attach points evenly across the edge with at least 28px to 48px clearance:
       \`attach_x(k) = card_x + (card_width * k) / (N + 1)\` for k = 1..N.
     * Each incoming arrow line MUST maintain its own dedicated vertical corridor leading to its distinct attach point without converging or colliding with neighboring lines.
3. Strict Obstacle Avoidance & Corridor Routing (NEVER CUT THROUGH CARDS - CRITICAL):
   - A connector path MUST NEVER cross behind, through, or over any intermediate component card or text!
   - NEVER draw a straight line from an inner column card through an adjacent card to reach another zone.
   - If connecting non-adjacent elements across pillars, you MUST either:
     a) Route along a dedicated clearance corridor using orthogonal elbows around the obstacles (\`M -> V -> H -> V -> H\`) with >= 16px clearance outside any card's rect; OR
     b) Connect from the outermost boundary component directly facing the destination.
   - Connector labels MUST sit in the open channel between pillars, NEVER overlapping or clipping against any card's border.
4. No Hairpin U-Turns, Orphan Stubs, or Truncated Connectors (CRITICAL):
   - NEVER draw a connector that loops back into its own source card or performs a cramped U-turn hook in a narrow gap (< 32px)!
   - When connecting a parent card to a child card positioned directly below it in a column:
     * If aligned vertically: Draw a clean, direct straight vertical arrow (\`M mid_x parent_bottom V child_top\`).
     * The vertical clearance between parent card bottom and the first child card MUST be at least 44px to 56px (NEVER < 32px).
   - NEVER leave orphan connector stubs or uncompleted elbows dangling in open space without reaching their target node.
   - Inter-tier horizontal connectors crossing between columns MUST have at least 24px of clear horizontal flight and must NEVER clip or graze adjacent card borders.
5. Text Line Length Budget & Forced Two-Line Wrapping (CRITICAL):
   - SVG \`<text>\` elements NEVER auto-wrap! In standard cards (width ~380-440px), a single text line MUST NOT exceed 52 characters (including spaces).
   - If a description or bullet exceeds 52 characters, you MUST split it into two explicit \`<tspan>\` tags:
     \`<text x="..." y="..."><tspan x="..." dy="0">First part of line...</tspan><tspan x="..." dy="16">Second part of line...</tspan></text>\`
   - NEVER allow text to touch or extend beyond \`card_x + card_width - 20px\`.
6. Card Height Must Strictly Exceed Lowest Text Line (NEVER SLICE TEXT):
   - Card \`<rect height="...">\` MUST be strictly calculated from its lowest text baseline:
     \`card_height >= (lowest_text_y - card_y) + 18px\` (minimum bottom padding of 18px).
   - Root / Bridge Card containing Badge + Title + Subtitle: Minimum height is 80px to 86px (NEVER <= 65px).
   - NEVER draw a card's bottom border through or touching any text baseline.
7. Inline Key-Value & Bullet Lists (NO SPLIT X COORDINATES - CRITICAL):
   - In single-line bullet points or key-value entries (e.g. "• Hardware Footprint: Runs on existing silicon"): NEVER split label and value into separate \`<text>\` tags with guessed X offsets.
   - Always use a SINGLE \`<text>\` element with inline \`<tspan font-weight="600">Hardware Footprint:</tspan> Runs on existing silicon...\` so the browser's layout engine automatically flows text without crashing words together.
   - If creating a formal two-column table, Column 2 MUST start at \`x2 >= x1 + max_label_width + 16px\` (allow at least 160px for technical labels).
8. XML Entity Safety & Arrows/Bullets (NEVER USE &bull; OR &rarr;):
   - Standard XML does NOT support HTML named entities. NEVER use \`&bull;\`, \`&nbsp;\`, \`&copy;\`, \`&mdash;\`, or arrow entities like \`&rarr;\`, \`&larr;\`, \`&harr;\` in SVG.
   - For arrows, use literal UTF-8 \`→\`, \`↓\`, \`↔\` or numeric entities \`&#8594;\`, \`&#8592;\`.
   - For bullets, use literal UTF-8 bullet \`•\` or numeric entity \`&#8226;\`.
   - For middle separators, use literal \`·\` or \`&#183;\`.
   - For standard escaping, ONLY use: \`&amp;\`, \`&lt;\`, \`&gt;\`, \`&quot;\`, \`&apos;\`.
9. Inter-Zone Breathing Room & Vertical Clearance (NEVER TOO CLOSE):
   - When stacking major zones, the vertical gap between adjacent zone borders MUST be at least 48px to 64px (NEVER <= 30px).
   - Inter-zone flow connectors require a minimum length of 40px so connector label badges (\`height=20px\`) have at least 10px clear stroke visible both above and below the badge.
   - Connector labels MUST NOT touch or graze the top border of the receiving zone or pillar (maintain >= 14px clearance).
10. Container Inset Padding & Card Grid Spacing:
   - In multi-component containers (e.g. Pillar A / Pillar B), inner component cards MUST start at \`y_container + 48px\` (24px for Zone title + 24px buffer).
   - Leave at least 20px horizontal padding between container borders and inner cards.
   - Component Grid Gap: Keep at least 16px horizontal and 16px vertical gap between component cards.
11. Card Height & Vertical Rhythm:
   - Do NOT use cramped fixed heights (< 65px) for cards containing title + badge + description:
     * Single-line title card: \`min-height = 56px\`.
     * Title + Subtitle card: \`min-height = 76px\`.
     * Title + 2-line Subtitle / Spec card: \`min-height = 92px\`.
   - Internal card padding MUST be at least 14px on all sides. Tag badge to title horizontal/vertical clearance MUST be >= 10px.
12. Strict Text Hierarchy & Collision-Free Stacking:
   - Inside any container or card, calculate explicit Y coordinates for each tier: Tag Badge \`y = top + 20\` -> Title \`y = tag_y + 24\` -> Subtitle \`y = title_bottom + 18\` -> Description \`y = subtitle_bottom + 16\`. Each line MUST have at least \`fontSize + 6px\` clearance. NEVER reuse identical or overlapping Y coordinates.
   - No Dual-Anchor Overlap: Never render an overarching container title and a child phase title at the same horizontal coordinate range. Container headers belong at \`y=22..28\`; column contents start below at \`y >= 54\`.
13. Horizontal Multi-Column Banners & Roadmaps:
   - Divide available width into strict disjoint column slots: \`x_col(i) = x0 + i * (col_width + col_gap)\`.
   - Column text MUST NEVER exceed \`col_width - 16px\`. Truncate or wrap multi-line text into explicit \`<tspan dy="16">\` tags.
14. Central Bridge Cards & Connector Stride:
   - Every connector exiting a component MUST run straight for at least 16px before turning or hosting a label badge.
   - Branch connector labels MUST sit outside the card bounds on horizontal connector runs, with an opaque background badge \`<rect fill="#ffffff" rx="3"/>\`.
   - Never let labels overlap card borders or connector corners.
15. XML & Tag Integrity:
   - Every \`<g>\` MUST have an exact closing \`</g>\`. Keep tag depth strictly balanced.
   - Explicit \`viewBox\` with ample height padding (+60px to 80px) to prevent bottom cutoff.
   - Output format: Wrap raw SVG in \`\`\`xml or \`\`\`svg code blocks without markdown wrapping.`;

export const DRAWIO_PROMPT = `### Standalone Draw.io (diagrams.net) Generation Guidelines:
1. Output Format:
   - Output raw, valid Draw.io XML wrapped in \`\`\`drawio or \`\`\`xml code blocks.
   - Document structure MUST contain:
     \`<mxfile host="Electron" version="21.0.0"><diagram id="..." name="Page-1"><mxGraphModel dx="1200" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1169" pageHeight="827" background="#ffffff"><root><mxCell id="0"/><mxCell id="1" parent="0"/>...</root></mxGraphModel></diagram></mxfile>\`
2. XML Entity Safety & HTML in Labels:
   - In \`mxCell\` values, if using HTML markup (e.g. bold, badges, icons), encode attribute values safely:
     * Use \`&lt;b&gt;Node Title&lt;/b&gt;\` instead of unescaped \`<b>\`.
     * Always set \`html=1\` in style when using HTML formatting.
   - Standard XML escaping: use \`&amp;\`, \`&lt;\`, \`&gt;\`, \`&quot;\`, \`&apos;\`.
3. Professional Styling & Palettes:
   - Modern clean style: rounded rectangular vertices with subtle border and crisp colors.
   - Recommended styles:
     * Card container: \`rounded=1;whiteSpace=wrap;html=1;arcSize=10;fillColor=#f8fafc;strokeColor=#cbd5e1;strokeWidth=1;fontFamily=Segoe UI, Roboto, sans-serif;\`
     * Active/Primary node: \`rounded=1;whiteSpace=wrap;html=1;arcSize=12;fillColor=#eff6ff;strokeColor=#3b82f6;strokeWidth=2;fontColor=#1e3a8a;fontStyle=1;\`
     * Accent emerald node: \`rounded=1;whiteSpace=wrap;html=1;arcSize=12;fillColor=#ecfdf5;strokeColor=#10b981;strokeWidth=1.5;fontColor=#064e3b;\`
     * Accent violet node: \`rounded=1;whiteSpace=wrap;html=1;arcSize=12;fillColor=#f5f3ff;strokeColor=#8b5cf6;strokeWidth=1.5;fontColor=#4c1d95;\`
     * Connectors / Edges: \`edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#64748b;strokeWidth=1.5;endArrow=classic;endFill=1;\`
4. Node Positioning & Layout:
   - Ensure explicit non-overlapping geometry: \`<mxGeometry x="100" y="100" width="180" height="70" as="geometry"/>\`
   - Maintain at least 40px~60px clearance between connected nodes for clear orthogonal routing.`;

/**
 * Editorial SVG template snippet adhering to loop-engg rules
 */
export const SAMPLE_EDITORIAL_SVG = `\`\`\`xml
<svg viewBox="0 0 860 380" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style="background:#ffffff; border-radius:12px; font-family:'Segoe UI',Roboto,sans-serif;">
  <!-- Canvas Frame -->
  <rect x="0" y="0" width="860" height="380" rx="12" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5"/>

  <!-- Diagram Header -->
  <text x="36" y="44" fill="#0f172a" font-size="20" font-weight="700">System Architecture &amp; Data Pipeline</text>
  <text x="36" y="68" fill="#64748b" font-size="12">Collision-free layout adhering to loop-engg Editorial SVG standards</text>

  <!-- Group 1: Presentation & Ingestion Tier -->
  <rect x="36" y="100" width="230" height="230" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
  <rect x="52" y="116" width="68" height="20" rx="4" fill="#eff6ff" stroke="#bfdbfe"/>
  <text x="60" y="130" fill="#1d4ed8" font-size="10" font-weight="700">ZONE 01</text>
  <text x="52" y="160" fill="#0f172a" font-size="14" font-weight="700">Ingestion Gateway</text>
  <text x="52" y="180" fill="#64748b" font-size="11">API Endpoint &amp; Event Stream</text>

  <rect x="52" y="206" width="198" height="100" rx="8" fill="#ffffff" stroke="#e2e8f0"/>
  <text x="66" y="232" fill="#0f172a" font-size="12" font-weight="600">Tauri IPC / WebSocket</text>
  <text x="66" y="254" fill="#334155" font-size="11">• Fast async bi-directional channel</text>
  <text x="66" y="274" fill="#334155" font-size="11">• JSON-RPC 2.0 protocol</text>
  <text x="66" y="294" fill="#10b981" font-size="11" font-weight="600">✓ Zero latency buffer</text>

  <!-- Flow Connector 1 -> 2 (Orthogonal run with opaque badge) -->
  <path d="M 266 215 L 310 215" stroke="#2563eb" stroke-width="2" fill="none" marker-end="url(#arrow-blue)"/>
  <rect x="272" y="205" width="32" height="20" rx="4" fill="#ffffff" stroke="#e2e8f0"/>
  <text x="278" y="219" fill="#2563eb" font-size="10" font-weight="700">SYNC</text>

  <!-- Group 2: Core Processing & Engine -->
  <rect x="310" y="100" width="240" height="230" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
  <rect x="326" y="116" width="68" height="20" rx="4" fill="#f5f3ff" stroke="#ddd6fe"/>
  <text x="334" y="130" fill="#6d28d9" font-size="10" font-weight="700">ZONE 02</text>
  <text x="326" y="160" fill="#0f172a" font-size="14" font-weight="700">Processing Engine</text>
  <text x="326" y="180" fill="#64748b" font-size="11">State Machine &amp; Parser</text>

  <rect x="326" y="206" width="208" height="100" rx="8" fill="#ffffff" stroke="#e2e8f0"/>
  <text x="340" y="232" fill="#0f172a" font-size="12" font-weight="600">Diagram Orchestrator</text>
  <text x="340" y="254" fill="#334155" font-size="11">• Editorial SVG sanitizer &amp; themes</text>
  <text x="340" y="274" fill="#334155" font-size="11">• Deflate-raw Draw.io unpacker</text>
  <text x="340" y="294" fill="#2563eb" font-size="11" font-weight="600">✓ Multi-renderer bridge</text>

  <!-- Flow Connector 2 -> 3 -->
  <path d="M 550 215 L 594 215" stroke="#059669" stroke-width="2" fill="none" marker-end="url(#arrow-green)"/>
  <rect x="556" y="205" width="32" height="20" rx="4" fill="#ffffff" stroke="#e2e8f0"/>
  <text x="562" y="219" fill="#059669" font-size="10" font-weight="700">DATA</text>

  <!-- Group 3: Storage & Presentation -->
  <rect x="594" y="100" width="230" height="230" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
  <rect x="610" y="116" width="68" height="20" rx="4" fill="#ecfdf5" stroke="#a7f3d0"/>
  <text x="618" y="130" fill="#047857" font-size="10" font-weight="700">ZONE 03</text>
  <text x="610" y="160" fill="#0f172a" font-size="14" font-weight="700">Export &amp; Storage</text>
  <text x="610" y="180" fill="#64748b" font-size="11">Local FS &amp; HTML Generator</text>

  <rect x="610" y="206" width="198" height="100" rx="8" fill="#ffffff" stroke="#e2e8f0"/>
  <text x="624" y="232" fill="#0f172a" font-size="12" font-weight="600">Standalone Artifacts</text>
  <text x="624" y="254" fill="#334155" font-size="11">• Standalone HTML with Zoom/Pan</text>
  <text x="624" y="274" fill="#334155" font-size="11">• Markdown document storage</text>
  <text x="624" y="294" fill="#d97706" font-size="11" font-weight="600">✓ Offline self-contained</text>

  <!-- Markers -->
  <defs>
    <marker id="arrow-blue" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 8 5 L 0 9 z" fill="#2563eb"/>
    </marker>
    <marker id="arrow-green" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 8 5 L 0 9 z" fill="#059669"/>
    </marker>
  </defs>
</svg>
\`\`\`
`;

/**
 * Draw.io snippet adhering to loop-engg standards
 */
export const SAMPLE_DRAWIO_XML = `\`\`\`drawio
<mxfile host="Electron" version="21.0.0">
  <diagram id="ArchitectureDiagram" name="Architecture">
    <mxGraphModel dx="1200" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1169" pageHeight="827" background="#ffffff">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />
        <!-- Zone 1: Client Gateway -->
        <mxCell id="zone1" value="&lt;b&gt;Client / Workspace Layer&lt;/b&gt;" style="rounded=1;whiteSpace=wrap;html=1;arcSize=10;fillColor=#f8fafc;strokeColor=#cbd5e1;strokeWidth=1.5;verticalAlign=top;fontFamily=Segoe UI, Roboto, sans-serif;fontSize=13;fontColor=#0f172a;spacingTop=10;" vertex="1" parent="1">
          <mxGeometry x="60" y="60" width="220" height="220" as="geometry" />
        </mxCell>
        <mxCell id="n1" value="&lt;b&gt;MDEdit Editor&lt;/b&gt;&lt;br/&gt;&lt;font color=&quot;#64748b&quot; size=&quot;11&quot;&gt;React 19 + Tauri FS&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;arcSize=12;fillColor=#eff6ff;strokeColor=#3b82f6;strokeWidth=1.5;fontColor=#1e3a8a;" vertex="1" parent="zone1">
          <mxGeometry x="25" y="50" width="170" height="60" as="geometry" />
        </mxCell>
        <mxCell id="n2" value="&lt;b&gt;File Sidebar&lt;/b&gt;&lt;br/&gt;&lt;font color=&quot;#64748b&quot; size=&quot;11&quot;&gt;Date/Time &amp;amp; Size Attributes&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;arcSize=12;fillColor=#ffffff;strokeColor=#cbd5e1;strokeWidth=1;fontColor=#334155;" vertex="1" parent="zone1">
          <mxGeometry x="25" y="130" width="170" height="60" as="geometry" />
        </mxCell>
        <!-- Zone 2: Processing Engine -->
        <mxCell id="zone2" value="&lt;b&gt;Visual Diagram Engine&lt;/b&gt;" style="rounded=1;whiteSpace=wrap;html=1;arcSize=10;fillColor=#f8fafc;strokeColor=#cbd5e1;strokeWidth=1.5;verticalAlign=top;fontFamily=Segoe UI, Roboto, sans-serif;fontSize=13;fontColor=#0f172a;spacingTop=10;" vertex="1" parent="1">
          <mxGeometry x="360" y="60" width="230" height="220" as="geometry" />
        </mxCell>
        <mxCell id="n3" value="&lt;b&gt;Editorial SVG Viewer&lt;/b&gt;&lt;br/&gt;&lt;font color=&quot;#64748b&quot; size=&quot;11&quot;&gt;4 Theme Modes &amp;amp; Zoom/Pan&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;arcSize=12;fillColor=#ecfdf5;strokeColor=#10b981;strokeWidth=1.5;fontColor=#064e3b;" vertex="1" parent="zone2">
          <mxGeometry x="25" y="50" width="180" height="60" as="geometry" />
        </mxCell>
        <mxCell id="n4" value="&lt;b&gt;Draw.io Viewer&lt;/b&gt;&lt;br/&gt;&lt;font color=&quot;#64748b&quot; size=&quot;11&quot;&gt;diagrams.net postMessage&lt;/font&gt;" style="rounded=1;whiteSpace=wrap;html=1;arcSize=12;fillColor=#f5f3ff;strokeColor=#8b5cf6;strokeWidth=1.5;fontColor=#4c1d95;" vertex="1" parent="zone2">
          <mxGeometry x="25" y="130" width="180" height="60" as="geometry" />
        </mxCell>
        <!-- Connector -->
        <mxCell id="e1" value="IPC / State" style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#2563eb;strokeWidth=2;fontColor=#2563eb;fontStyle=1;fontSize=11;endArrow=classic;endFill=1;" edge="1" source="n1" target="n3" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
        <mxCell id="e2" value="Unpack" style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#8b5cf6;strokeWidth=1.5;fontColor=#8b5cf6;fontStyle=1;fontSize=11;endArrow=classic;endFill=1;" edge="1" source="n2" target="n4" parent="1">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
\`\`\`
`;
