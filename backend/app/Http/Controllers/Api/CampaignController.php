<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CampaignResource;
use App\Models\Campaign;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class CampaignController extends Controller
{
    /**
     * @var list<string>
     */
    private const PLATFORMS = [
        'Facebook Ads',
        'Google Search',
        'Instagram',
        'LinkedIn Ads',
    ];

    /**
     * @var list<string>
     */
    private const STATUSES = [
        'Active',
        'Paused',
        'Completed',
    ];

    public function index(): AnonymousResourceCollection
    {
        $campaigns = Campaign::query()->latest()->get();

        return CampaignResource::collection($campaigns);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate(
            $this->storeRules(),
            $this->validationMessages()
        );

        $campaign = Campaign::create($validated);

        return (new CampaignResource($campaign))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Campaign $campaign): CampaignResource
    {
        return new CampaignResource($campaign);
    }

    public function update(Request $request, Campaign $campaign): CampaignResource
    {
        $validated = $request->validate(
            $this->updateRules($campaign),
            $this->validationMessages()
        );

        $campaign->update($validated);

        return new CampaignResource($campaign);
    }

    public function destroy(Campaign $campaign): JsonResponse
    {
        $campaign->delete();

        return response()->json([
            'message' => 'Campaign deleted successfully.',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function storeRules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'platform' => ['required', 'string', Rule::in(self::PLATFORMS)],
            'status' => ['required', 'string', Rule::in(self::STATUSES)],
            'budget' => ['required', 'numeric', 'min:0', 'max:99999999.99'],
            'spend_progress' => ['sometimes', 'numeric', 'min:0', 'max:99999999.99', 'lte:budget'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function updateRules(Campaign $campaign): array
    {
        $budget = $campaign->budget;

        if ($this->requestHasNumericBudget()) {
            $budget = request()->input('budget');
        }

        return [
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'platform' => ['sometimes', 'required', 'string', Rule::in(self::PLATFORMS)],
            'status' => ['sometimes', 'required', 'string', Rule::in(self::STATUSES)],
            'budget' => ['sometimes', 'required', 'numeric', 'min:0', 'max:99999999.99'],
            'spend_progress' => ['sometimes', 'numeric', 'min:0', 'max:99999999.99', 'lte:'.$budget],
        ];
    }

    private function requestHasNumericBudget(): bool
    {
        return request()->has('budget') && is_numeric(request()->input('budget'));
    }

    /**
     * @return array<string, string>
     */
    private function validationMessages(): array
    {
        return [
            'name.required' => 'The campaign name is required.',
            'name.string' => 'The campaign name must be a valid string.',
            'name.max' => 'The campaign name may not exceed 255 characters.',
            'platform.required' => 'The campaign platform is required.',
            'platform.in' => 'The selected platform is invalid. Allowed values: Facebook Ads, Google Search, Instagram, LinkedIn Ads.',
            'status.required' => 'The campaign status is required.',
            'status.in' => 'The selected status is invalid. Allowed values: Active, Paused, Completed.',
            'budget.required' => 'The campaign budget is required.',
            'budget.numeric' => 'The campaign budget must be a number.',
            'budget.min' => 'The campaign budget must be at least 0.',
            'budget.max' => 'The campaign budget exceeds the maximum allowed value.',
            'spend_progress.numeric' => 'The spend progress must be a number.',
            'spend_progress.min' => 'The spend progress must be at least 0.',
            'spend_progress.max' => 'The spend progress exceeds the maximum allowed value.',
            'spend_progress.lte' => 'The spend progress cannot exceed the campaign budget.',
        ];
    }
}
