<?php

namespace Database\Factories;

use App\Models\Lead;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Lead>
 */
class LeadFactory extends Factory
{
    protected $model = Lead::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $sources = [
            'Facebook Ads',
            'Google Search',
            'Organic Traffic',
            'Referral',
        ];

        $statuses = [
            'New Leads',
            'Contacted',
            'In Negotiation',
            'Converted',
        ];

        return [
            'name' => fake()->company(),
            'email' => fake()->optional(0.85)->companyEmail(),
            'source' => fake()->randomElement($sources),
            'status' => fake()->randomElement($statuses),
        ];
    }
}
