<?php

namespace Tests\Feature;

use Tests\TestCase;

class ApplicationSmokeTest extends TestCase
{
    public function test_central_health_endpoint_is_available(): void
    {
        $this->getJson('http://lvh.me/api/health')
            ->assertOk()
            ->assertJson([
                'status' => 'ok',
                'scope' => 'central',
            ]);
    }
}
