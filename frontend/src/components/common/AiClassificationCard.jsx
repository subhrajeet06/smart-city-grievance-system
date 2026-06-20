import PriorityBadge from './PriorityBadge'

export default function AiClassificationCard({ complaint }) {
  const { aiCategory, aiCategoryDisplayName, aiConfidence, aiKeywords, aiSentiment, priority } = complaint

  const hasAiData = aiCategory || priority

  if (!hasAiData) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5">
        <div className="flex items-center gap-2 text-slate-500">
          <span className="text-lg">🤖</span>
          <p className="text-sm font-medium">AI Classification Pending…</p>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Gemini is analysing this complaint. The page will update shortly.
        </p>
      </div>
    )
  }

  const confidenceColor =
    aiConfidence >= 80 ? 'text-emerald-600' :
    aiConfidence >= 50 ? 'text-amber-600'   : 'text-red-500'

  const sentimentColor =
    aiSentiment === 'URGENT'   ? 'text-red-600 bg-red-50 border-red-200'   :
    aiSentiment === 'NEGATIVE' ? 'text-orange-600 bg-orange-50 border-orange-200' :
                                  'text-slate-600 bg-slate-50 border-slate-200'

  return (
    <div className="rounded-xl border border-purple-200 bg-purple-50 p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-lg">🤖</span>
        <h3 className="text-sm font-semibold text-purple-900">AI Classification Result</h3>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        <div>
          <dt className="text-xs font-medium uppercase text-purple-500">Category</dt>
          <dd className="mt-0.5 text-sm font-semibold text-purple-800">
            {aiCategoryDisplayName || aiCategory || '—'}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium uppercase text-purple-500">Priority</dt>
          <dd className="mt-0.5">
            <PriorityBadge priority={priority} />
          </dd>
        </div>

        {aiConfidence != null && (
          <div>
            <dt className="text-xs font-medium uppercase text-purple-500">Confidence</dt>
            <dd className={`mt-0.5 text-sm font-bold ${confidenceColor}`}>
              {Number(aiConfidence).toFixed(0)}%
            </dd>
          </div>
        )}

        {aiSentiment && (
          <div>
            <dt className="text-xs font-medium uppercase text-purple-500">Sentiment</dt>
            <dd className="mt-0.5">
              <span className={`inline-block rounded border px-2 py-0.5 text-xs font-medium ${sentimentColor}`}>
                {aiSentiment}
              </span>
            </dd>
          </div>
        )}
      </dl>

      {aiKeywords && (
        <div className="mt-3">
          <dt className="text-xs font-medium uppercase text-purple-500">Keywords</dt>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {aiKeywords.split(',').map((k) => k.trim()).filter(Boolean).map((kw) => (
              <span key={kw} className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs text-purple-700">
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
