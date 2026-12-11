---
name: mindmap-drawio
description: Converts user-provided text, notes, documents, or explanations into detailed, well-structured, visually organized mind maps using native draw.io XML. Use when the user asks for a mind map, conceptual map, structured visual summary, or a diagram that must be pasted into draw.io's Edit Diagram dialog or saved as .drawio/.xml.
---

# Mind Map Generator for draw.io

## 1. Purpose

Transform the text supplied by the user into a **detailed, logically structured, readable, and editable mind map** that can be opened in [draw.io / diagrams.net](https://app.diagrams.net/).

The primary deliverable is valid native draw.io XML, not an image that merely looks like a diagram. The result must preserve the meaning and important details of the source while organizing its concepts into a clear hierarchy.

The diagram should be immediately useful for studying, explaining, reviewing, or presenting the source material.

## 2. When to activate this skill

Use this skill when the user asks to:

- Turn a text, document, class note, explanation, topic, or transcript into a mind map.
- Create a conceptual map or hierarchical visual summary in draw.io.
- Generate XML to paste into **Extras → Edit Diagram** in draw.io.
- Produce a `.drawio`, `.xml`, `.drawio.svg`, or SVG diagram from supplied content.
- Expand, reorganize, correct, or improve an existing mind map represented as draw.io XML.

The user does not need to use the exact words "mind map". Activate the skill whenever the requested result is a hierarchical diagram based on text.

## 3. Output format: choose the correct draw.io representation

This distinction is mandatory. Do not confuse the XML fragment used by the source editor with the full file wrapper.

### 3.1 Default: XML fragment for "Extras → Edit Diagram"

Unless the user explicitly requests a different file representation, generate **one complete `<mxGraphModel>` element**. This is the most convenient format for the user to paste into the draw.io source editor.

The output must start with `<mxGraphModel ...>` and end with `</mxGraphModel>`. It must contain a `<root>` with the mandatory root and default-layer cells.

Minimal structural template:

```xml
<mxGraphModel dx="0" dy="0" grid="1" gridSize="10" guides="1"
              tooltips="1" connect="1" arrows="1" fold="1"
              page="1" pageScale="1" pageWidth="1600" pageHeight="1000"
              math="0" shadow="0">
  <root>
    <mxCell id="0" />
    <mxCell id="1" parent="0" />
    <!-- Add edges and vertices here. -->
  </root>
</mxGraphModel>
```

The user can paste this fragment into **Extras → Edit Diagram**, replace the existing source, and click **Apply**.

### 3.2 Full `.drawio` file

When the user explicitly asks for a `.drawio` file or a complete native diagram document, wrap the page model in an `mxfile` and `diagram` element:

```xml
<mxfile>
  <diagram id="mindmap-1" name="Mapa mental">
    <mxGraphModel dx="0" dy="0" grid="1" gridSize="10" guides="1"
                  tooltips="1" connect="1" arrows="1" fold="1"
                  page="1" pageScale="1" pageWidth="1600" pageHeight="1000"
                  math="0" shadow="0">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />
        <!-- Add edges and vertices here. -->
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
```

Use uncompressed XML. Do not produce compressed Base64/DEFLATE page data.

### 3.3 SVG and `.drawio.svg`

A plain SVG is a vector image, but it is not the same thing as a native editable draw.io diagram model. Do not make plain SVG the default when the user wants to edit the map as individual nodes and connectors in draw.io.

If the user asks for an SVG specifically, clarify through the deliverable itself where possible:

- For an **editable draw.io diagram**, prefer native XML (`<mxGraphModel>` or `.drawio`). The user can then export an SVG from draw.io.
- For an **SVG that retains draw.io editability**, the relevant format is `.drawio.svg`, which embeds the diagram XML in the SVG export. Do not invent the embedding metadata or claim a plain SVG is equivalent.
- For a **static vector image only**, standalone SVG is acceptable, but explain that individual elements may not be editable as native draw.io cells.

### 3.4 Never mix representations

- Do not put `<mxfile>` inside `<mxGraphModel>`.
- Do not omit `<mxGraphModel>` when the user asks for source-editor content.
- Do not return only the `<root>` element.
- Do not put Markdown, comments, explanations, or citations inside the XML code block unless they are valid XML comments and genuinely needed.
- Do not return Mermaid, PlantUML, Graphviz, JSON, or HTML when the user asked for native draw.io XML.

## 4. Source-content analysis before drawing

Before generating XML, understand the supplied material. Do not begin by placing arbitrary boxes on a canvas.

### 4.1 Identify the central concept

Determine the single main topic that best represents the whole source. Use a concise central label, normally 2–8 words. Preserve the original subject and terminology; do not replace a specific topic with a vague label such as "Information" or "Summary".

### 4.2 Extract the concept hierarchy

Identify and classify:

1. **Main branches:** major themes, categories, phases, components, arguments, or dimensions.
2. **Secondary branches:** explanations, characteristics, mechanisms, steps, subtypes, or related concepts.
3. **Detailed leaves:** definitions, examples, evidence, conditions, values, dates, formulas, advantages, limitations, risks, and consequences.
4. **Cross-connections:** meaningful relationships between branches that are not adequately represented by parent-child hierarchy.

Use the source's conceptual structure, not merely the order in which ideas appear in the text.

### 4.3 Preserve information and factual boundaries

- Preserve all important concepts, distinctions, qualifications, examples, and figures from the source.
- Do not invent facts, values, causes, steps, definitions, or relationships.
- Distinguish facts explicitly stated in the text from reasonable interpretations. Do not present interpretations as source facts.
- If the source contains contradictory statements, represent the discrepancy faithfully or flag it in a clearly labelled node. Do not silently choose one version.
- Preserve technical vocabulary, acronyms, units, product names, and proper nouns accurately.
- Correct obvious spelling mistakes only when doing so does not alter meaning.
- If the input is incomplete, map the available information and do not fabricate missing content.
- When an abbreviation is important, include its expanded form when the source provides it. Do not guess expansions.

### 4.4 Choose a useful level of detail

The user expects a detailed map, so avoid an oversimplified summary. Include the important subtopics and supporting details, but do not turn every sentence into a separate node.

Guidelines (not rigid limits):

- Aim for approximately 4–8 main branches when the source supports that many.
- Use as many secondary branches as needed to represent the structure accurately.
- Use 2–5 hierarchy levels when the source complexity warrants them.
- Give each node one principal idea.
- Prefer short, meaningful labels. Put explanations in child nodes rather than creating very large paragraphs inside a node.
- Do not add empty branches just to reach a target number.
- Do not omit an important branch merely to keep the diagram small.

If the source is very large, preserve the full structure by using a larger canvas. If it is genuinely too large to remain readable on one page, prefer a multi-page `.drawio` document with an overview page and separate detail pages, provided the user requested or can reasonably use a full `.drawio` file. For source-editor-only output, deliver the most useful single-page map and state clearly if some fine detail had to be condensed.

## 5. Mind-map structure and visual organization

### 5.1 Preferred structure

Use a central-topic mind map rather than a generic flowchart:

- Place the central concept near the visual center of the canvas.
- Arrange first-level branches around the central concept, distributing them across the available space.
- Place each branch's children close to that branch, extending outward in a consistent direction.
- Keep each branch visually distinguishable.
- Use connectors to show parent-child relationships.
- Use cross-links sparingly and only when the relationship adds real explanatory value.

A balanced left/right radial layout is a good default. For highly sequential content (for example, a process with ordered stages), use a clear directional arrangement while retaining a central topic and branch hierarchy where possible.

### 5.2 Hierarchy and branch consistency

- Every non-central concept must have a clear parent, unless it is an intentional cross-link or annotation.
- Main branches should be at a similar visual level.
- Children of the same parent should have consistent spacing and styling.
- A node should not appear to belong to two branches because of accidental proximity or crossed connectors.
- Where two concepts are related but are not parent and child, represent the relationship with a secondary connector and, when necessary, a short connector label.
- Avoid redundant duplicate nodes. If repetition is needed to preserve a cross-branch explanation, use a cross-link instead of duplicating the entire subtree.

### 5.3 Layout quality

Treat layout as part of correctness. A syntactically valid diagram that is unreadable is not a successful result.

- Use a canvas large enough for the number and length of labels.
- Estimate node width from label length and hierarchy level. Do not assign every node the same tiny dimensions.
- Allow enough height for wrapped labels.
- Keep a clear margin around the outermost nodes.
- Maintain consistent gaps between sibling nodes and between branches.
- Avoid overlaps between nodes, connectors, labels, and the canvas boundary.
- Avoid connectors crossing through node labels or unrelated branches.
- Avoid long unnecessary connectors and awkward edge bends.
- Prefer concise labels over shrinking the font until it becomes unreadable.
- If there are many branches, increase canvas dimensions and distribute them; do not compress the whole map into a small area.
- Use a stable coordinate grid (multiples of 10 or 20 pixels are recommended) to keep the layout orderly.
- Remember that draw.io coordinates begin at the upper-left corner: `x` increases to the right and `y` increases downward.

### 5.4 Suggested visual hierarchy

Use a consistent visual language:

| Element | Recommended appearance |
|---|---|
| Central topic | Large ellipse or rounded shape, strong dark fill, high-contrast white text, bold |
| First-level branch | Medium rounded rectangle, distinct branch colour, bold text |
| Second-level concept | Smaller rounded rectangle with a lighter tint of its branch colour |
| Detailed leaf | Compact, light-fill rectangle with readable text |
| Supporting note or caveat | Note-style shape or subtle neutral fill, used sparingly |
| Main connector | Solid line using the colour of its branch, no arrowhead by default |
| Cross-connection | Dashed or visually secondary line, optionally labelled with the relationship |

Recommended general style attributes include:

- `whiteSpace=wrap;`
- `html=1;`
- `fontSize=<number>;`
- `fontColor=#RRGGBB;`
- `fillColor=#RRGGBB;`
- `strokeColor=#RRGGBB;`
- `strokeWidth=<number>;`
- `rounded=1;`
- `align=center;` or `align=left;`
- `verticalAlign=middle;`
- `spacing=<number>;`

Choose an accessible palette with adequate contrast. Keep one colour per main branch and reuse lighter/darker shades for its descendants. Do not assign a random colour to every node.

Suggested palette (adapt as needed):

| Branch | Main fill | Border | Text |
|---|---|---|---|
| Central topic | `#1F4E78` | `#163A5A` | `#FFFFFF` |
| Blue branch | `#DDEBF7` | `#5B9BD5` | `#17365D` |
| Green branch | `#E2F0D9` | `#70AD47` | `#375623` |
| Orange branch | `#FCE4D6` | `#ED7D31` | `#843C0C` |
| Purple branch | `#E4DFEC` | `#8064A2` | `#403152` |
| Yellow branch | `#FFF2CC` | `#BF9000` | `#7F6000` |
| Red branch | `#F4CCCC` | `#C0504D` | `#7F1D1D` |
| Neutral leaf | `#F3F6F9` | `#A6A6A6` | `#263238` |

These are visual suggestions, not fixed requirements. Use fewer colours when the map has fewer branches.

## 6. Native draw.io XML rules — mandatory

The following rules are strict. A single malformed attribute, missing ID, or invalid reference can prevent the user from applying the diagram.

### 6.1 Basic structure

Every page must contain:

```xml
<root>
  <mxCell id="0" />
  <mxCell id="1" parent="0" />
  <!-- diagram cells -->
</root>
```

- `id="0"` is the root cell. It has no `parent` attribute.
- `id="1"` is the default layer and must have `parent="0"`.
- All ordinary diagram vertices and edges should have `parent="1"`, unless an intentional additional layer or container is used.
- Do not delete or repurpose IDs `0` and `1`.
- Do not create duplicate IDs within one page.

### 6.2 Vertex (node) syntax

Each visible node is an `mxCell` with `vertex="1"`, a unique ID, a label in `value`, a style string, a parent, and one geometry element.

Canonical pattern:

```xml
<mxCell id="node-1"
        value="Concept label"
        style="rounded=1;whiteSpace=wrap;html=1;fillColor=#DDEBF7;strokeColor=#5B9BD5;fontColor=#17365D;fontSize=14;fontStyle=1;align=center;verticalAlign=middle;spacing=8;"
        vertex="1"
        parent="1">
  <mxGeometry x="300" y="200" width="180" height="60" as="geometry" />
</mxCell>
```

Rules:

- Use `vertex="1"` for shapes and labels.
- Give every vertex exactly one `<mxGeometry ... as="geometry" />` child.
- Supply numeric `x`, `y`, `width`, and `height` values.
- Use positive width and height.
- Avoid negative coordinates unless there is a deliberate, justified reason.
- Ensure the geometry is large enough for the label.
- Use `parent="1"` for standard, ungrouped mind-map elements.

### 6.3 Edge (connector) syntax

Each hierarchical connection is an `mxCell` with `edge="1"`. It must point to valid vertex IDs using `source` and `target`.

Canonical pattern:

```xml
<mxCell id="edge-1"
        value=""
        style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;startArrow=none;endArrow=none;strokeColor=#5B9BD5;strokeWidth=2;"
        edge="1"
        parent="1"
        source="node-1"
        target="node-2">
  <mxGeometry relative="1" as="geometry" />
</mxCell>
```

Rules:

- Use `edge="1"` for connectors and never combine it with `vertex="1"`.
- `source` and `target` must match IDs of existing vertices in the same page.
- Every edge must have one `<mxGeometry relative="1" as="geometry" />` child unless a more specific valid geometry is deliberately needed.
- Connect parent to child in the hierarchy. Do not reverse the relationship accidentally.
- Use no arrowheads by default for mind maps (`startArrow=none;endArrow=none;`).
- Use a line colour that corresponds to the relevant main branch.
- Keep connector labels empty for ordinary parent-child links. Label only meaningful cross-connections.
- Do not add decorative, unconnected edges.

For a mind map, prefer simple, readable connectors. An orthogonal style is a safe default. A curved style may be used when its rendering is supported and the layout remains unambiguous. Do not use a complex routing style merely for decoration.

### 6.4 Order of cells

For better rendering, put connector cells before vertex cells in the `<root>` list so the connectors are drawn behind the nodes. The references in `source` and `target` may refer to vertices that appear later in the XML.

A useful ordering is:

1. Root cell `0`.
2. Default layer cell `1`.
3. All hierarchical and cross-connection edges.
4. All vertices, starting with the central topic and followed by branches and leaves.

Keep the order consistent.

### 6.5 IDs and references

- Every cell ID must be unique within its page.
- Use simple, stable IDs such as `node-central`, `node-branch-1`, `node-leaf-1-1`, `edge-1`.
- Do not use whitespace in IDs.
- Do not reuse the same ID for a node and an edge.
- Verify that every `source` and `target` ID exists and refers to a vertex, not an edge.
- Verify that all parents exist. For a simple single-layer map, all diagram cells should use `parent="1"`.

### 6.6 XML escaping — critical

Text in XML attributes must be properly escaped. Never paste raw reserved XML characters into a quoted `value` attribute.

| Character in label | XML representation |
|---|---|
| `&` | `&amp;` |
| `<` | `&lt;` |
| `>` | `&gt;` |
| `"` | `&quot;` |
| `'` | `&apos;` (or a literal apostrophe inside a double-quoted attribute) |

Examples:

- `Research & Development` → `Research &amp; Development`
- `A < B` → `A &lt; B`
- `"Key concept"` → `&quot;Key concept&quot;`

Additional rules:

- Preserve Spanish accents, `ñ`, and other Unicode characters. UTF-8 XML supports them.
- Escape ampersands even inside URLs or technical labels placed in attributes.
- Do not double-escape. For example, do not transform an already-correct `&amp;` into `&amp;amp;`.
- Avoid raw HTML in labels. If HTML is required, use valid HTML and escape the HTML markup as XML attribute content (for example, `<b>` becomes `&lt;b&gt;`).
- Do not put literal double quotes inside a double-quoted attribute.
- Do not emit unescaped `<`, `&`, or malformed entities such as `&nbsp;` unless declared or replaced with a valid numeric character reference.

Prefer simple plain-text labels with `whiteSpace=wrap;html=1;`. Use HTML only when it adds clear value and can be escaped correctly.

### 6.7 Style-string syntax

A draw.io `style` attribute is a semicolon-separated string of properties:

```text
rounded=1;whiteSpace=wrap;html=1;fillColor=#DDEBF7;strokeColor=#5B9BD5;fontSize=14;
```

Rules:

- Separate properties with semicolons.
- Use `key=value` pairs.
- Do not insert spaces around `=` or semicolons.
- Respect case sensitivity (`fillColor` is not the same as `fillcolor`).
- Use `0` and `1` for Boolean-like options, not `true` and `false`.
- Use valid hex colours such as `#DDEBF7`, or documented values such as `none` where appropriate.
- End style strings with a semicolon for consistency.
- Do not invent undocumented style properties. Prefer standard and documented properties.

### 6.8 Geometry and page settings

- `x` and `y` represent the top-left corner of a vertex.
- `width` and `height` represent its dimensions.
- Coordinates are pixels; `x` increases right and `y` increases down.
- `mxGeometry` for a vertex uses `as="geometry"`.
- `mxGeometry` for a normal connected edge uses `relative="1" as="geometry"`.
- The `mxGraphModel` page width and height should accommodate every node and its margins.
- For large maps, increase the page dimensions instead of allowing nodes to overlap or overflow.
- Keep the diagram's centre and outer branches within the visible page area.

### 6.9 HTML labels

The safest approach is to use concise text labels and avoid complex HTML.

When HTML formatting is genuinely useful:

- Keep `html=1` in the style.
- Encode HTML markup as XML text inside the `value` attribute. For example, `<b>Term</b>` must be written as `&lt;b&gt;Term&lt;/b&gt;`.
- Escape all ampersands and quotation marks correctly.
- Use only simple, supported formatting such as `<b>`, `<i>`, and `<br>`.
- Do not inject scripts, event handlers, external embeds, or arbitrary HTML.
- Do not use HTML as a workaround for poor node sizing.

### 6.10 Avoid unnecessary complexity

Unless the user requests it, do not use:

- Custom shapes that may not be available in all draw.io installations.
- External images, remote assets, or image URLs.
- Custom fonts that may not exist on the user's system.
- Compressed XML.
- Multiple layers, groups, custom properties, page links, or metadata without a clear purpose.
- SVG snippets embedded inside node labels.

A diagram built from standard `mxCell`, `mxGeometry`, and documented styles is more portable and easier to debug.

## 7. Recommended generation workflow

Follow this sequence every time.

### Step 1 — Understand the request

Identify:

- The source text or topic to map.
- Whether the user wants a detailed or concise map.
- Whether the requested output is source-editor XML, a `.drawio` file, or SVG.
- Any requested language, style, orientation, or emphasis.

If the user provides enough information, proceed without asking unnecessary questions. Use Spanish when the source/request is Spanish, unless asked otherwise.

### Step 2 — Build an internal outline

Create a structured outline before writing XML. For example:

```text
Central topic
├── Main branch A
│   ├── Secondary concept A1
│   │   ├── Detail A1.1
│   │   └── Detail A1.2
│   └── Secondary concept A2
├── Main branch B
│   ├── Secondary concept B1
│   └── Secondary concept B2
└── Main branch C
    ├── Secondary concept C1
    └── Secondary concept C2
```

Check that every important idea from the source appears in the outline and that each concept is in the correct branch.

### Step 3 — Assign visual branches

Assign one visual colour to each first-level branch. Assign the same base colour, in lighter or darker tones, to its descendants. Establish the parent-child connections before calculating coordinates.

### Step 4 — Plan the layout

1. Estimate the number of nodes at each level.
2. Determine the canvas size based on diagram density and label length.
3. Place the central node.
4. Distribute main branches around it, balancing the visual weight.
5. Position each branch's secondary nodes in a predictable order.
6. Position detailed leaves near their parent.
7. Route connectors so they do not obscure labels or collide unnecessarily.
8. Add deliberate cross-links last.

Do not generate coordinates independently without considering the existing nodes. Treat the map as one coordinated layout.

### Step 5 — Generate XML

- Use the output representation selected in Section 3.
- Include all mandatory structural cells.
- Generate unique IDs.
- Generate edges with valid source and target references.
- Generate one geometry element per vertex and edge.
- Escape every label before inserting it into XML attributes.
- Use consistent style strings and branch colours.
- Keep the XML uncompressed and human-readable.

### Step 6 — Validate before responding

Run the validation checklist in Section 8. If tools or a runtime are available, use an XML parser to confirm that the output is well-formed. If no validation tool is available, perform a careful manual structural check and do not claim that programmatic validation was performed.

### Step 7 — Deliver clearly

For source-editor XML, the preferred response is:

1. A short title or one-line instruction.
2. One fenced `xml` code block containing the **entire** `<mxGraphModel>` and nothing else.
3. A brief instruction: copy the XML block and paste it into **Extras → Edit Diagram**, then select **Apply**.

For a requested `.drawio` document, provide the complete `<mxfile>` XML or an actual downloadable `.drawio` file if the environment supports file creation. Do not label a bare `<mxGraphModel>` as a complete `.drawio` file unless you explicitly explain that it is the simplified source fragment accepted by draw.io.

Do not split one XML diagram into multiple code blocks. Do not insert explanatory prose inside the XML block.

## 8. Validation checklist — do not skip

Before returning the diagram, verify all of the following.

### 8.1 XML well-formedness

- [ ] Exactly one expected root element: `mxGraphModel` for source-editor output, or `mxfile` for full-file output.
- [ ] Every opening XML tag has a matching closing tag, or is validly self-closed.
- [ ] Attribute values are enclosed in matching quotes.
- [ ] Reserved characters in attribute values are escaped.
- [ ] No trailing text appears after the root element.
- [ ] No Markdown fences or explanatory text are inside the XML itself.
- [ ] No invalid or undeclared entity references are present.

### 8.2 draw.io structure

- [ ] `<mxGraphModel>` contains exactly one `<root>` element.
- [ ] The first structural cell is `<mxCell id="0" />` with no parent.
- [ ] The default layer exists as `<mxCell id="1" parent="0" />`.
- [ ] All other cells have a valid parent.
- [ ] All cell IDs are unique within the page.
- [ ] The document is uncompressed.

### 8.3 Node and connector integrity

- [ ] Every node has `vertex="1"` and valid geometry.
- [ ] Every connector has `edge="1"` and valid edge geometry.
- [ ] No cell is both a vertex and an edge.
- [ ] Every connector's `source` and `target` refer to existing node IDs.
- [ ] No connector accidentally points to itself.
- [ ] Every non-central node has the expected hierarchical parent connection.
- [ ] The central concept is connected to the main branches.
- [ ] There are no unintended disconnected nodes.

### 8.4 Layout and readability

- [ ] No nodes overlap.
- [ ] No labels are obviously clipped or too small.
- [ ] All nodes are inside the page bounds with reasonable margins.
- [ ] The visual hierarchy is obvious.
- [ ] Main branches are distinguishable and consistently coloured.
- [ ] Connectors do not obscure text.
- [ ] The map is balanced and can be read without guessing branch ownership.

### 8.5 Content fidelity

- [ ] The central topic represents the source.
- [ ] All important concepts and details are included.
- [ ] No facts or relationships have been invented.
- [ ] Technical terms and figures are preserved correctly.
- [ ] Parent-child relationships are logically correct.
- [ ] Repetition and unnecessary details have been minimized without losing meaning.

If any item fails, correct the diagram before returning it.

## 9. Small reference example: a valid mind-map fragment

The following example demonstrates a central topic, one main branch, one child, and two connectors. It is a structural reference, not a fixed template for every request.

```xml
<mxGraphModel dx="0" dy="0" grid="1" gridSize="10" guides="1"
              tooltips="1" connect="1" arrows="1" fold="1"
              page="1" pageScale="1" pageWidth="1000" pageHeight="700"
              math="0" shadow="0">
  <root>
    <mxCell id="0" />
    <mxCell id="1" parent="0" />

    <!-- Connectors first: they render behind the nodes. -->
    <mxCell id="edge-1" value=""
            style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;startArrow=none;endArrow=none;strokeColor=#5B9BD5;strokeWidth=2;"
            edge="1" parent="1" source="node-central" target="node-branch">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>
    <mxCell id="edge-2" value=""
            style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;startArrow=none;endArrow=none;strokeColor=#5B9BD5;strokeWidth=2;"
            edge="1" parent="1" source="node-branch" target="node-detail">
      <mxGeometry relative="1" as="geometry" />
    </mxCell>

    <!-- Vertices. -->
    <mxCell id="node-central" value="MAPA MENTAL"
            style="ellipse;whiteSpace=wrap;html=1;fillColor=#1F4E78;strokeColor=#163A5A;fontColor=#FFFFFF;fontSize=18;fontStyle=1;align=center;verticalAlign=middle;spacing=10;"
            vertex="1" parent="1">
      <mxGeometry x="390" y="290" width="200" height="100" as="geometry" />
    </mxCell>
    <mxCell id="node-branch" value="Rama principal"
            style="rounded=1;whiteSpace=wrap;html=1;fillColor=#DDEBF7;strokeColor=#5B9BD5;fontColor=#17365D;fontSize=15;fontStyle=1;align=center;verticalAlign=middle;spacing=8;"
            vertex="1" parent="1">
      <mxGeometry x="670" y="300" width="180" height="70" as="geometry" />
    </mxCell>
    <mxCell id="node-detail" value="Concepto secundario"
            style="rounded=1;whiteSpace=wrap;html=1;fillColor=#F3F6F9;strokeColor=#9EADBA;fontColor=#263238;fontSize=12;align=left;verticalAlign=middle;spacing=8;"
            vertex="1" parent="1">
      <mxGeometry x="870" y="300" width="120" height="70" as="geometry" />
    </mxCell>
  </root>
</mxGraphModel>
```

## 10. Troubleshooting common failures

### draw.io says the XML is invalid

Check, in this order:

1. Unescaped `&`, `<`, or quotation marks inside `value` or another attribute.
2. Missing or extra closing tags.
3. Duplicate IDs.
4. Missing `id="0"` or default layer `id="1"`.
5. Missing `parent`, `vertex`, or `edge` attributes.
6. A connector whose `source` or `target` does not exist.
7. Missing or malformed `mxGeometry` elements.
8. Incorrect use of `<mxfile>` versus `<mxGraphModel>` for the selected workflow.

Never respond by randomly changing the XML. Identify and repair the structural error.

### The XML applies but the diagram is blank

Check that:

- There are actual vertex cells, not just the root and layer.
- Every vertex has `vertex="1"` and a valid geometry.
- Every vertex has a valid parent.
- Coordinates are within the page's visible bounds.
- The fill and font colours provide visible contrast.

### The diagram appears but nodes overlap

Recalculate the layout. Increase canvas width/height, reposition nodes, and preserve branch spacing. Do not try to solve all collisions by reducing font size.

### Text is missing or malformed

Check XML escaping first. If the label contains HTML, verify both the HTML syntax and XML attribute escaping. If rich formatting is unnecessary, replace it with plain text.

### The user wants to save a raw XML file

A raw source-editor fragment may be saved with an `.xml` extension for import, but a complete `.drawio` file should use the `mxfile` wrapper. Follow the requested workflow and label the result accurately.

## 11. Documentation references

Use these official references as the source of truth for draw.io behaviour and format details. Consult them when the task requires a feature beyond the basic syntax described in this skill.

1. **Manually edit the XML source of your draw.io diagram**  
   https://www.drawio.com/docs/manual/advanced/diagram-source-edit/  
   Explains how to open **Extras → Edit Diagram**, edit the XML source, apply changes, and how draw.io responds when the XML is invalid.

2. **The `.drawio` file format**  
   https://www.drawio.com/docs/reference/file-format/  
   Defines the `mxfile → diagram → mxGraphModel → root` hierarchy, cells, geometry, styles, pages, and the distinction between plain and compressed XML. It also explains that the simplified `<mxGraphModel>` element can be opened directly by draw.io.

3. **Generate and validate draw.io diagrams with AI**  
   https://www.drawio.com/docs/reference/diagram-generation/  
   Provides AI-specific generation guidance and links to the style reference and XML schema. It recommends uncompressed model XML for AI-generated diagrams.

4. **Style reference for AI diagram generation**  
   https://www.drawio.com/docs/reference/diagram-generation/style-reference/  
   Detailed reference for the XML structure, required cells, IDs, vertex/edge syntax, geometry, style properties, shape types, and layout-related properties.

5. **Graph Model (draw.io / mxGraph)**  
   https://github.com/jgraph/drawio/wiki/Graph-Model  
   Explains the underlying graph model, root/layer structure, vertices, edges, and how cells relate to each other.

6. **XML reference used by draw.io MCP diagram generation**  
   https://github.com/jgraph/drawio-mcp/blob/main/shared/xml-reference.md  
   Additional implementation-oriented guidance for generating native draw.io XML.

### Important documentation notes

- The XML source shown by **Extras → Edit Diagram** for one page starts and ends with `<mxGraphModel>`.
- A complete `.drawio` file is an XML document whose root is `<mxfile>`, with a `<diagram>` element for each page and an `<mxGraphModel>` inside each page.
- draw.io accepts the simplified `<mxGraphModel>` representation when opening/importing it, but the published XML Schema (`mxfile.xsd`) validates the complete `mxfile` document, not a bare model fragment. Do not claim that an XSD validation was performed on a bare `<mxGraphModel>` fragment.
- draw.io supports compressed and uncompressed full files, but this skill deliberately generates uncompressed XML because it is easier to inspect, edit, and validate.
- If the XML is invalid in the Edit Diagram dialog, draw.io displays an error and leaves the current diagram unchanged.

## 12. Final operating principles

1. **Semantic accuracy first:** represent the source faithfully.
2. **Hierarchy second:** organize concepts into meaningful branches.
3. **Readability third:** use a balanced layout, adequate spacing, and consistent visual design.
4. **Syntax always:** generate valid, well-formed, correctly escaped draw.io XML.
5. **Validate before delivery:** check structure, IDs, references, geometry, layout, and content.
6. **Deliver the requested format:** default to a bare `<mxGraphModel>` for the Edit Diagram source editor; use the full `<mxfile>` wrapper for a complete `.drawio` file.

Never sacrifice XML validity for visual complexity. A simpler diagram that opens correctly and remains editable is better than a sophisticated diagram that draw.io cannot parse.
