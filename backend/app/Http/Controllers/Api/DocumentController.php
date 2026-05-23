<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\DocumentResource;
use App\Models\Document;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DocumentController extends Controller
{
    /**
     * @var list<string>
     */
    private const TYPES = [
        'Invoice',
        'Report',
        'Contract',
    ];

    public function index(): AnonymousResourceCollection
    {
        $documents = Document::query()->latest()->get();

        return DocumentResource::collection($documents);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate(
            $this->storeRules(),
            $this->validationMessages()
        );

        $file = $request->file('file');
        $filePath = $file->store('documents', 'public');

        $document = Document::create([
            'title' => $validated['title'],
            'type' => $validated['type'],
            'file_path' => $filePath,
            'file_size' => $this->formatFileSize($file->getSize()),
        ]);

        return (new DocumentResource($document))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Document $document): DocumentResource
    {
        return new DocumentResource($document);
    }

    public function update(Request $request, Document $document): DocumentResource
    {
        $validated = $request->validate(
            $this->updateRules(),
            $this->validationMessages()
        );

        $document->update($validated);

        return new DocumentResource($document);
    }

    public function destroy(Document $document): JsonResponse
    {
        if ($document->file_path && Storage::disk('public')->exists($document->file_path)) {
            Storage::disk('public')->delete($document->file_path);
        }

        $document->delete();

        return response()->json([
            'message' => 'Document deleted successfully.',
        ]);
    }

    public function download(Document $document): StreamedResponse|JsonResponse
    {
        if (! $document->file_path || ! Storage::disk('public')->exists($document->file_path)) {
            return response()->json([
                'message' => 'File not found.',
            ], 404);
        }

        $extension = pathinfo($document->file_path, PATHINFO_EXTENSION);
        $downloadName = $extension
            ? $document->title.'.'.$extension
            : $document->title;

        return Storage::disk('public')->download($document->file_path, $downloadName);
    }

    private function formatFileSize(int $bytes): string
    {
        if ($bytes >= 1_048_576) {
            return number_format($bytes / 1_048_576, 1).' MB';
        }

        if ($bytes >= 1024) {
            return number_format($bytes / 1024, 1).' KB';
        }

        return $bytes.' B';
    }

    /**
     * @return array<string, mixed>
     */
    private function storeRules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'type' => ['required', 'string', Rule::in(self::TYPES)],
            'file' => ['required', 'file', 'max:10240', 'mimes:pdf,doc,docx,jpg,png'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function updateRules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'type' => ['sometimes', 'required', 'string', Rule::in(self::TYPES)],
        ];
    }

    /**
     * @return array<string, string>
     */
    private function validationMessages(): array
    {
        return [
            'title.required' => 'The document title is required.',
            'title.string' => 'The document title must be a valid string.',
            'title.max' => 'The document title may not exceed 255 characters.',
            'type.required' => 'The document type is required.',
            'type.in' => 'The selected type is invalid. Allowed values: Invoice, Report, Contract.',
            'file.required' => 'A file is required.',
            'file.file' => 'The uploaded value must be a valid file.',
            'file.max' => 'The file may not be larger than 10 MB.',
            'file.mimes' => 'The file must be a PDF, Word document, JPG, or PNG.',
        ];
    }
}
