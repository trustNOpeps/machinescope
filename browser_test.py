from playwright.sync_api import sync_playwright, expect
import pathlib,tempfile,shutil,urllib.request,time,json
for i in range(20):
    try:
        urllib.request.urlopen('http://127.0.0.1:8000').close()
        break
    except Exception:
        time.sleep(.5)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
    for width in (320,390,768,1440):
        c=browser.new_context(viewport={'width':width,'height':900},accept_downloads=True,is_mobile=width<=390,has_touch=width<=390)
        page=c.new_page()
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto('http://127.0.0.1:8000')
        assert page.locator('#dominant').inner_text()=='32'
        assert page.locator('#count').inner_text()=='1024'
        page.locator('#rpm').fill('1920')
        page.locator('#rpm').dispatch_event('change')
        assert page.locator('#peakRows tr td:last-child').all_text_contents()[:2] == ['1','2']
        page.locator('#channel').select_option('2')
        assert page.locator('#unit').input_value()=='°C'
        page.locator('#channel').select_option('1')
        page.locator('#mode').select_option('time')
        assert page.locator('#dominant').inner_text()=='32'
        with tempfile.TemporaryDirectory() as td:
            path=pathlib.Path(td)
            for name,selector in [('report.json','#export'),('spectrum.csv','#spectrumcsv'),('signal.png','#png'),('project.json','#backup')]:
                with page.expect_download() as d:
                    page.locator(selector).click()
                d.value.save_as(path/name)
            assert json.loads((path/'report.json').read_text())['spectrum']['dominant']['frequency']==32
            assert (path/'signal.png').read_bytes().startswith(b'\x89PNG\r\n\x1a\n')
            assert 'frequency_Hz' in (path/'spectrum.csv').read_text()
            csv=path/'irregular.csv'
            csv.write_text('time,sensor\n0,1\n1,2\n2,3\n4,4\n5,5\n6,6\n7,7\n8,8\n')
            page.locator('#file').set_input_files(csv)
            expect(page.locator('#source')).to_have_text('irregular.csv')
            page.locator('#channel').select_option('1')
            page.locator('#mode').select_option('time')
            assert page.locator('#spectrumcsv').is_disabled()
            assert 'tidak seragam' in page.locator('#samplingnote').inner_text()
            page.locator('#restore').set_input_files(path/'project.json')
            expect(page.locator('#dominant')).to_have_text('32')
            assert page.locator('#spectrumcsv').is_enabled()
        page.locator('#size').fill('256')
        page.locator('#size').dispatch_event('change')
        assert page.locator('#trendrows tr').count()==4
        page.evaluate("window.print=()=>{window.__report=document.getElementById('printsheet').innerText}")
        page.locator('#print').click()
        assert 'MachineScope / Laporan analisis' in page.evaluate('window.__report')
        assert page.locator('html').get_attribute('lang')=='id'
        assert page.locator('h1').inner_text()=='Dengarkan mesin Anda.'
        page.locator('#language').select_option('en')
        assert page.locator('h1').inner_text()=='Listen to your machine.'
        assert page.locator('#rpm').input_value()=='1920'
        assert page.locator('#dominant').inner_text()=='32'
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
        page.locator('#print').click()
        assert 'MachineScope / Analysis report' in page.evaluate('window.__report')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),width
        page.reload()
        assert page.locator('html').get_attribute('lang')=='en'
        page.locator('#language').select_option('id')
        assert page.locator('#count').inner_text()=='1024'
        assert not errors,errors
        print('PASS viewport',width,'FFT, mapping, irregular rejection, CSV, PNG, JSON restore, trend, print',flush=True)
        c.close()
    browser.close()
