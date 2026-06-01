<?php
require_once __DIR__ . '/config.php';

class XmlHandler
{
    // ─── Jobs ────────────────────────────────────────────────────────────────

    public function getAllJobs(): array
    {
        if (!file_exists(JOBS_XML_PATH)) {
            return [];
        }
        $xml = simplexml_load_file(JOBS_XML_PATH);
        if ($xml === false) {
            return [];
        }
        $jobs = [];
        foreach ($xml->job as $job) {
            $jobs[] = $this->jobToArray($job);
        }
        return $jobs;
    }

    public function getJobById(int $id): ?array
    {
        if (!file_exists(JOBS_XML_PATH)) {
            return null;
        }
        $xml = simplexml_load_file(JOBS_XML_PATH);
        if ($xml === false) {
            return null;
        }
        foreach ($xml->job as $job) {
            if ((int)$job->id === $id) {
                return $this->jobToArray($job);
            }
        }
        return null;
    }

    public function addJob(array $data): int|false
    {
        $dom = $this->loadOrCreateDom(JOBS_XML_PATH, 'jobs');

        // Find next ID
        $xpath  = new DOMXPath($dom);
        $ids    = $xpath->query('//job/id');
        $maxId  = 0;
        foreach ($ids as $idNode) {
            $val = (int)$idNode->nodeValue;
            if ($val > $maxId) {
                $maxId = $val;
            }
        }
        $newId = $maxId + 1;

        $root = $dom->documentElement;
        $job  = $dom->createElement('job');
        $root->appendChild($job);

        $this->addTextChild($dom, $job, 'id',          (string)$newId);
        $this->addTextChild($dom, $job, 'title',       $data['title']);
        $this->addTextChild($dom, $job, 'company',     $data['company']);
        $this->addTextChild($dom, $job, 'location',    $data['location']);
        $this->addTextChild($dom, $job, 'type',        $data['type']);
        $this->addTextChild($dom, $job, 'salary',      (string)(int)$data['salary']);
        $this->addTextChild($dom, $job, 'currency',    $data['currency'] ?? 'INR');
        $this->addTextChild($dom, $job, 'description', $data['description']);
        $this->addTextChild($dom, $job, 'posted_date', date('Y-m-d'));

        return $this->saveDom($dom, JOBS_XML_PATH) ? $newId : false;
    }

    public function deleteJob(int $id): bool
    {
        if (!file_exists(JOBS_XML_PATH)) {
            return false;
        }
        $dom   = new DOMDocument();
        $dom->load(JOBS_XML_PATH);
        $xpath = new DOMXPath($dom);
        $nodes = $xpath->query("//job[id='" . $id . "']");
        if ($nodes->length === 0) {
            return false;
        }
        $node = $nodes->item(0);
        $node->parentNode->removeChild($node);
        return $this->saveDom($dom, JOBS_XML_PATH);
    }

    public function updateJob(int $id, array $data): bool
    {
        if (!file_exists(JOBS_XML_PATH)) {
            return false;
        }
        $dom   = new DOMDocument();
        $dom->load(JOBS_XML_PATH);
        $xpath = new DOMXPath($dom);
        $nodes = $xpath->query("//job[id='" . $id . "']");
        if ($nodes->length === 0) {
            return false;
        }
        $job    = $nodes->item(0);
        $fields = ['title', 'company', 'location', 'type', 'salary', 'currency', 'description'];
        foreach ($fields as $field) {
            if (!isset($data[$field])) {
                continue;
            }
            $child = $xpath->query($field, $job)->item(0);
            if ($child) {
                $child->nodeValue = ($field === 'salary')
                    ? (string)(int)$data[$field]
                    : $data[$field];
            }
        }
        return $this->saveDom($dom, JOBS_XML_PATH);
    }

    // ─── Applications ────────────────────────────────────────────────────────

    public function saveApplication(array $data): bool
    {
        $dom = $this->loadOrCreateDom(APPS_XML_PATH, 'applications');
        $root = $dom->documentElement;

        $app = $dom->createElement('application');
        $root->appendChild($app);

        $this->addTextChild($dom, $app, 'id',           (string)(time() . rand(100, 999)));
        $this->addTextChild($dom, $app, 'job_id',       (string)(int)$data['job_id']);
        $this->addTextChild($dom, $app, 'name',         $data['name']);
        $this->addTextChild($dom, $app, 'email',        $data['email']);
        $this->addTextChild($dom, $app, 'phone',        $data['phone'] ?? '');
        $skills = is_array($data['skills'] ?? null) ? implode(', ', $data['skills']) : ($data['skills'] ?? '');
        $this->addTextChild($dom, $app, 'skills',       $skills);
        $this->addTextChild($dom, $app, 'experience',   (string)(int)($data['experience'] ?? 0));
        $this->addTextChild($dom, $app, 'resume_text',  $data['resume_text'] ?? '');
        $this->addTextChild($dom, $app, 'submitted_at', date('Y-m-d H:i:s'));

        return $this->saveDom($dom, APPS_XML_PATH);
    }

    public function getApplicationsByJob(int $jobId): array
    {
        if (!file_exists(APPS_XML_PATH)) {
            return [];
        }
        $xml = simplexml_load_file(APPS_XML_PATH);
        if ($xml === false) {
            return [];
        }
        $result = [];
        foreach ($xml->application as $app) {
            if ((int)$app->job_id === $jobId) {
                $result[] = [
                    'id'           => (string)$app->id,
                    'job_id'       => (int)$app->job_id,
                    'name'         => (string)$app->name,
                    'email'        => (string)$app->email,
                    'phone'        => (string)$app->phone,
                    'skills'       => (string)$app->skills,
                    'experience'   => (int)$app->experience,
                    'submitted_at' => (string)$app->submitted_at,
                ];
            }
        }
        return $result;
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────

    private function jobToArray(\SimpleXMLElement $job): array
    {
        return [
            'id'          => (int)$job->id,
            'title'       => (string)$job->title,
            'company'     => (string)$job->company,
            'location'    => (string)$job->location,
            'type'        => (string)$job->type,
            'salary'      => (int)$job->salary,
            'currency'    => isset($job->currency) ? (string)$job->currency : 'USD',
            'description' => (string)$job->description,
            'posted_date' => (string)$job->posted_date,
        ];
    }

    private function loadOrCreateDom(string $path, string $rootTag): DOMDocument
    {
        $dom = new DOMDocument('1.0', 'UTF-8');
        $dom->formatOutput = true;
        if (file_exists($path)) {
            $dom->load($path);
        } else {
            $dom->appendChild($dom->createElement($rootTag));
        }
        return $dom;
    }

    private function addTextChild(DOMDocument $dom, DOMElement $parent, string $tag, string $value): void
    {
        $el = $dom->createElement($tag);
        $el->appendChild($dom->createTextNode($value));
        $parent->appendChild($el);
    }

    private function saveDom(DOMDocument $dom, string $path): bool
    {
        $dom->formatOutput = true;
        return $dom->save($path) !== false;
    }
}
