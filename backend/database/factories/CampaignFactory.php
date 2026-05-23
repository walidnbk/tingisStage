<?php

namespace Database\Factories;

use App\Models\Campaign;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Campaign>
 */
class CampaignFactory extends Factory
{
    protected $model = Campaign::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $platforms = [
            'Facebook Ads',
            'Google Search',
            'Instagram',
            'LinkedIn Ads',
        ];

        $statuses = [
            'Active',
            'Paused',
            'Completed',
        ];

        $campaignThemes = [
            'Brand Awareness',
            'Retargeting',
            'Lead Generation',
            'Summer Promo',
            'Q3 Performance',
            'B2B Outreach',
            'Product Launch',
            'Holiday Sale',
        ];

        $platform = fake()->randomElement($platforms);
        $status = fake()->randomElement($statuses);
        $budget = fake()->numberBetween(2_500, 50_000);

        $spendProgress = match ($status) {
            'Completed' => $budget,
            'Active' => fake()->numberBetween((int) ($budget * 0.15), (int) ($budget * 0.92)),
            'Paused' => fake()->numberBetween((int) ($budget * 0.10), (int) ($budget * 0.65)),
        };

        return [
            'name' => fake()->randomElement($campaignThemes).' - '.fake()->company(),
            'platform' => $platform,
            'status' => $status,
            'budget' => number_format($budget, 2, '.', ''),
            'spend_progress' => number_format(min($spendProgress, $budget), 2, '.', ''),
        ];
    }
}
