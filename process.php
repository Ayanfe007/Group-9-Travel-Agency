<?php
require_once __DIR__ . '/db.php';
function h(string $value): string { return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); $errors = ['Please submit the enquiry form to continue.']; }
else {
    $full_name = trim((string)($_POST['full_name'] ?? ''));
    $email = trim((string)($_POST['email'] ?? ''));
    $phone = trim((string)($_POST['phone'] ?? ''));
    $destination = trim((string)($_POST['destination'] ?? ''));
    $travel_date = trim((string)($_POST['travel_date'] ?? ''));
    $travellers = trim((string)($_POST['travellers'] ?? ''));
    $service_required = trim((string)($_POST['service_required'] ?? ''));
    $message = trim((string)($_POST['message'] ?? ''));
    $errors = [];
    if ($full_name === '') $errors[] = 'Full name is required.'; elseif (strlen($full_name) > 100) $errors[] = 'Full name must not exceed 100 characters.';
    if ($email === '') $errors[] = 'Email address is required.'; elseif (strlen($email) > 150) $errors[] = 'Email must not exceed 150 characters.'; elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'Please enter a valid email address.';
    if ($phone === '') $errors[] = 'Phone number is required.'; elseif (strlen($phone) > 20) $errors[] = 'Phone number must not exceed 20 characters.';
    if ($destination === '') $errors[] = 'Destination is required.'; elseif (strlen($destination) > 150) $errors[] = 'Destination must not exceed 150 characters.';
    if ($travel_date !== '') { $date = DateTime::createFromFormat('!Y-m-d', $travel_date); if (!$date || $date->format('Y-m-d') !== $travel_date) $errors[] = 'Please enter a valid travel date.'; elseif ($date < new DateTime('today')) $errors[] = 'Travel date cannot be in the past.'; }
    if ($travellers !== '') { $count = filter_var($travellers, FILTER_VALIDATE_INT); if ($count === false || $count < 1) $errors[] = 'Number of travellers must be a positive whole number.'; }
    if ($service_required === '') $errors[] = 'Please select a service.'; elseif (strlen($service_required) > 100) $errors[] = 'Service required must not exceed 100 characters.';
    if ($message === '') $errors[] = 'Your message is required.'; elseif (strlen($message) > 2000) $errors[] = 'Your message must not exceed 2,000 characters.';
    if (!$errors) {
        $travel_date_value = $travel_date === '' ? null : $travel_date;
        $travellers_value = $travellers === '' ? null : (int)$travellers;
        $stmt = $conn->prepare('INSERT INTO enquiries (full_name,email,phone,destination,travel_date,travellers,service_required,message) VALUES (?,?,?,?,?,?,?,?)');
        if ($stmt) {
            $stmt->bind_param('sssssiss', $full_name, $email, $phone, $destination, $travel_date_value, $travellers_value, $service_required, $message);
            if (!$stmt->execute()) $errors[] = 'We could not save your enquiry. Check the database setup and try again.';
            $stmt->close();
        } else $errors[] = 'We could not prepare your enquiry. Check the database setup.';
    }
}
$conn->close();
$success = $_SERVER['REQUEST_METHOD'] === 'POST' && !$errors;
?>
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0F7B3F"><title><?php echo $success ? 'Enquiry received' : 'Enquiry status'; ?> — GreenRoute Travels</title><link rel="icon" href="images/Logo.png" type="image/png"><link rel="stylesheet" href="css/style.css?v=17"><script src="js/script.js" defer></script></head><body class="response-page">
<a class="skip-link" href="#main">Skip to content</a><header class="site-header"><div class="container header-inner"><a class="brand" href="index.html" aria-label="GreenRoute Travels home"><img src="images/Logo-display.png" alt="" width="128" height="108"><span>GreenRoute<small>TRAVELS</small></span></a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav" aria-label="Open navigation"><span></span><span></span><span></span></button><nav class="main-nav" id="main-nav" aria-label="Primary navigation"><a href="index.html">Home</a><a href="about.html">About</a><a href="packages.html">Packages</a><a href="travel-tips.html">Travel Tips &amp; FAQs</a><a class="nav-enquiry" href="enquiry.html">Make an Enquiry <span>↗</span></a></nav></div></header>
<main id="main" class="response-main"><section class="response-card">
<?php if ($success): ?><p class="eyebrow">THANK YOU · G/R</p><h1>Your enquiry is with us.</h1><p>Your details were saved to the local project database.</p><p class="response-alert"><strong>Important:</strong> This is a travel enquiry only. It does not reserve travel, take payment or complete a real booking. No email is sent automatically.</p><a class="button button-green" href="index.html">Back to the home page <span>↗</span></a>
<?php else: ?><p class="eyebrow">LET’S TRY THAT AGAIN</p><h1>We couldn’t submit this yet.</h1><p>Please review the following and return to the form:</p><ul class="response-errors"><?php foreach ($errors as $error): ?><li><?php echo h($error); ?></li><?php endforeach; ?></ul><p class="response-alert">Submitting a form creates an enquiry only—not a real booking.</p><a class="button button-green" href="enquiry.html">Return to the enquiry form <span>↗</span></a><?php endif; ?></section></main>
<footer class="site-footer"><div class="container footer-grid"><div class="footer-about"><a class="brand footer-brand" href="index.html"><img src="images/Logo-display.png" alt="" width="104" height="90"><span>GreenRoute<small>TRAVELS</small></span></a><p>Journeys with a lighter footprint.<br>Made for the curious.</p></div><div><h2>Navigate</h2><a href="index.html">Home</a><a href="about.html">About</a><a href="packages.html">Packages</a></div><div><h2>Plan your journey</h2><a href="travel-tips.html">Travel Tips &amp; FAQs</a><a href="enquiry.html">Make an Enquiry</a><a href="image-credits.html">Image credits</a></div><div class="footer-note"><h2>A note from GreenRoute</h2><p>This student project collects demo enquiries only. It does not sell trips or confirm real bookings.</p></div></div><div class="container footer-bottom"><span>© <span data-year>2026</span> GreenRoute Travels · Group 9</span><span>Travel curious. Travel considered.</span></div></footer></body></html>
