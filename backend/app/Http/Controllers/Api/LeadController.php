<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\LeadResource;
use App\Models\Lead;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class LeadController extends Controller
{
    /**
     * @var list<string>
     */
    private const SOURCES = [
        'Facebook Ads',
        'Google Search',
        'Organic Traffic',
        'Referral',
    ];

    /**
     * @var list<string>
     */
    private const STATUSES = [
        'New Leads',
        'Contacted',
        'In Negotiation',
        'Converted',
    ];

    public function index(): AnonymousResourceCollection
    {
        $leads = Lead::query()->latest()->get();

        return LeadResource::collection($leads);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate(
            $this->storeRules(),
            $this->validationMessages()
        );

        $lead = Lead::create($validated);

        return (new LeadResource($lead))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Lead $lead): LeadResource
    {
        return new LeadResource($lead);
    }

    public function update(Request $request, Lead $lead): LeadResource
    {
        $validated = $request->validate(
            $this->updateRules(),
            $this->validationMessages()
        );

        $lead->update($validated);

        return new LeadResource($lead);
    }

    public function destroy(Lead $lead): JsonResponse
    {
        $lead->delete();

        return response()->json([
            'message' => 'Lead deleted successfully.',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function storeRules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'source' => ['required', 'string', Rule::in(self::SOURCES)],
            'status' => ['sometimes', 'string', Rule::in(self::STATUSES)],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function updateRules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => ['sometimes', 'nullable', 'email', 'max:255'],
            'source' => ['sometimes', 'required', 'string', Rule::in(self::SOURCES)],
            'status' => ['sometimes', 'required', 'string', Rule::in(self::STATUSES)],
        ];
    }

    /**
     * @return array<string, string>
     */
    private function validationMessages(): array
    {
        return [
            'name.required' => 'The lead name is required.',
            'name.string' => 'The lead name must be a valid string.',
            'name.max' => 'The lead name may not exceed 255 characters.',
            'email.email' => 'The email address must be valid.',
            'email.max' => 'The email address may not exceed 255 characters.',
            'source.required' => 'The lead source is required.',
            'source.in' => 'The selected source is invalid. Allowed values: Facebook Ads, Google Search, Organic Traffic, Referral.',
            'status.in' => 'The selected status is invalid. Allowed values: New Leads, Contacted, In Negotiation, Converted.',
        ];
    }
}
