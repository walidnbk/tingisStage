<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Campaign;
use App\Models\Document;
use App\Models\Lead;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Collection;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $totalAdSpend = (float) Campaign::query()->sum('spend_progress');
        $totalLeads = Lead::query()->count();
        $costPerLead = $totalLeads > 0
            ? round($totalAdSpend / $totalLeads, 2)
            : 0.0;

        $convertedLeads = Lead::query()->where('status', 'Converted')->count();
        $conversionRate = $totalLeads > 0
            ? round(($convertedLeads / $totalLeads) * 100, 1)
            : 0.0;

        return response()->json([
            'total_ad_spend' => $totalAdSpend,
            'total_leads' => $totalLeads,
            'cost_per_lead' => $costPerLead,
            'conversion_rate' => $conversionRate,
            'recent_activities' => $this->buildRecentActivities(),
            'chart_data' => $this->buildChartData($totalAdSpend),
        ]);
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function buildRecentActivities(): array
    {
        $leadActivities = Lead::query()
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn (Lead $lead) => [
                'id' => 'lead-'.$lead->id,
                'title' => $lead->name,
                'description' => "New lead added via {$lead->source}",
                'type' => 'lead',
                'created_at' => $lead->created_at?->toIso8601String(),
                'time_ago' => $lead->created_at?->diffForHumans() ?? '',
            ]);

        $documentActivities = Document::query()
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn (Document $document) => [
                'id' => 'document-'.$document->id,
                'title' => $document->title,
                'description' => "{$document->type} uploaded to the document center",
                'type' => 'document',
                'created_at' => $document->created_at?->toIso8601String(),
                'time_ago' => $document->created_at?->diffForHumans() ?? '',
            ]);

        return Collection::make($leadActivities)
            ->concat($documentActivities)
            ->sortByDesc('created_at')
            ->take(5)
            ->values()
            ->all();
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function buildChartData(float $totalAdSpend): array
    {
        $chartData = [];

        for ($i = 3; $i >= 0; $i--) {
            $weekStart = Carbon::now()->subWeeks($i)->startOfWeek();
            $weekEnd = Carbon::now()->subWeeks($i)->endOfWeek();

            $conversions = Lead::query()
                ->whereBetween('created_at', [$weekStart, $weekEnd])
                ->count();

            $chartData[] = [
                'name' => 'Week '.(4 - $i),
                'traffic' => 0,
                'conversions' => $conversions,
            ];
        }

        $totalConversions = array_sum(array_column($chartData, 'conversions'));

        foreach ($chartData as &$week) {
            if ($totalAdSpend <= 0) {
                $week['traffic'] = 0;
                continue;
            }

            if ($totalConversions > 0) {
                $week['traffic'] = (int) round(
                    $totalAdSpend * ($week['conversions'] / $totalConversions)
                );
            } else {
                $week['traffic'] = (int) round($totalAdSpend / 4);
            }
        }

        unset($week);

        return $chartData;
    }
}
