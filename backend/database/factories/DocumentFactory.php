<?php

namespace Database\Factories;

use App\Models\Document;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Document>
 */
class DocumentFactory extends Factory
{
    protected $model = Document::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $types = [
            'Invoice',
            'Report',
            'Contract',
        ];

        $type = fake()->randomElement($types);
        $title = $this->generateTitle($type);
        $extension = fake()->randomElement(['pdf', 'xlsx', 'docx']);
        $folder = Str::lower($type).'s';
        $slug = Str::slug($title);

        return [
            'title' => $title,
            'type' => $type,
            'file_path' => "documents/{$folder}/{$slug}.{$extension}",
            'file_size' => fake()->optional(0.9)->randomFloat(1, 0.5, 25.0).' MB',
        ];
    }

    private function generateTitle(string $type): string
    {
        return match ($type) {
            'Invoice' => 'Invoice #'.fake()->numberBetween(1000, 9999),
            'Report' => fake()->randomElement([
                'SEO Performance Report',
                'PPC Campaign Report',
                'Social Media Analytics',
                'Monthly Marketing Report',
                'Q'.fake()->numberBetween(1, 4).' Performance Report',
            ]).' - '.fake()->monthName().' '.fake()->year(),
            'Contract' => fake()->company().' '.fake()->randomElement([
                'Service Agreement',
                'Master Service Contract',
                'Retainer Agreement',
                'NDA',
            ]),
        };
    }
}
