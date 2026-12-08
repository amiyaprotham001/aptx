export function appendOpenAIChatChunk(
  buffer: string,
  chunk: string,
  onContent: (content: string) => void,
) {
  const lines = `${buffer}${chunk}`.split("\n");
  const remainder = lines.pop() ?? "";

  for (const line of lines) {
    if (!line.startsWith("data:")) {
      continue;
    }

    const data = line.slice(5).trim();
    if (data === "[DONE]") {
      continue;
    }

    let event: unknown;
    try {
      event = JSON.parse(data);
    } catch {
      throw new Error("The provider returned malformed streaming data.");
    }

    if (
      typeof event !== "object" ||
      event === null ||
      !("choices" in event) ||
      !Array.isArray(event.choices)
    ) {
      throw new Error("The provider returned an unsupported stream event.");
    }

    const firstChoice: unknown = event.choices[0];
    if (
      typeof firstChoice === "object" &&
      firstChoice !== null &&
      "delta" in firstChoice &&
      typeof firstChoice.delta === "object" &&
      firstChoice.delta !== null &&
      "content" in firstChoice.delta &&
      typeof firstChoice.delta.content === "string"
    ) {
      onContent(firstChoice.delta.content);
    }
  }

  return remainder;
}
