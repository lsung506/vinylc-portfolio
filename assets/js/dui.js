(function(window, $, undefined) {
    'use strict';
    
    /*
     * ================================================================================
     * 폼 관련 함수
     * ================================================================================
     */
    /**
     * 폼 관련 함수
     * 
     * @namespace
     * @name form
     */
    var __form__ = {
        /**
         * 폼 요소 좌우 공백 제거
         * 
         * @function
         * @param {Element} form 폼 객체
         * @returns {Element} 폼 객체
         */
        trim: function(form) {
            var $form = $(document.getElementById(form) || document.forms[form] || form);
            
            $form.find(':input[type!="file"][type!="button"][type!="image"][type!="reset"][type!="submit"]:not(button)').each(function() {
                // CKEditor 제외
                if (window.CKEDITOR && CKEDITOR.instances[this.id]) {
                    return;
                }
                
                this.value = $.trim(this.value);
            });
            
            return $form[0];
        },
        
        /**
         * 폼 요소 초기화
         * 
         * @function
         * @param {Element} form 폼 객체
         * @returns {Element} 폼 객체
         */
        clear: function(form) {
            var $form = $(document.getElementById(form) || document.forms[form] || form);
            
            $form.find(':input[type!="button"][type!="image"][type!="reset"][type!="submit"]:not(button)').each(function() {
                // CKEditor 제외
                if (window.CKEDITOR && CKEDITOR.instances[this.id]) {
                    return;
                }
                
                switch (this.tagName.toLowerCase()) {
                case 'input':
                    switch (this.type.toLowerCase()) {
                    case 'checkbox':
                    case 'radio':
                        this.checked = false;
                        break;
                    case 'file':
                        var pnode = this.parentNode,
                            tform = document.createElement('form');
                        
                        pnode.replaceChild(tform, this);
                        tform.appendChild(this);
                        tform.reset();
                        pnode.replaceChild(this, tform);
                        break;
                    default:
                        this.value = '';
                        break;
                    }
                    break;
                case 'select':
                    this.selectedIndex = -1;
                    break;
                case 'textarea':
                    this.value = '';
                    break;
                default:
                    this.value = '';
                    break;
                }
            });
            
            return $form[0];
        },
        
        /**
         * 폼 요소 객체로 직렬화
         * 
         * @function
         * @param {Element} form
         * @returns {Object} 직렬화 된 객체
         */
        serializeObject: function(form) {
            var $form = $(document.getElementById(form) || document.forms[form] || form),
                data = $form.serializeArray(),
                obj = {},
                i, x;
            
            for (i = 0; x = data[i]; i += 1) {
                obj[data[i].name] = data[i].value;
            }
            
            return obj;
        },
        
        validateSelect: function(input) {
        	
        	var $input = $(document.getElementById(input) || input),
            	required = $input.attr('data-valid-required'),
            	message = $input.attr('data-valid-message'),
            	result = true;
        	
        	// 필수 체크
            if (required && required !== 'false') {
            	
                result =  $input.parent('div').hasClass('placeholder');
                
                if (result) {
                    //message = (required && required !== 'true') ? required : (message || '필수 항목입니다.');
                	message = (required && required !== 'true') ? required : message;
                }
            }
            
            // 실패 처리
            if ( result) {
            	if(message !== undefined){
            		alert(message);
            	}
            	$input.parent('div').addClass('wran');
            	$input.parent('div').attr("tabindex", -1).focus();
            }

            return !result;
        },
        
        /**
         * 입력 값 검증
         * 
         * @function
         * @param {Element} input 폼 요소
         * @returns {Boolean} 검증 성공 여부
         */
        validateInput: function(input) {
            var $input = $(document.getElementById(input) || input),
                value = $input.val(),
                required = $input.attr('data-valid-required'),
                pattern = $input.attr('data-valid-pattern'),
                message = $input.attr('data-valid-message'),
                func = null,
                result = true;

            
            // 필수 체크
            if (required && required !== 'false') {
                result = !! value;
                if (!result) {
                    //message = (required && required !== 'true') ? required : (message || '필수 항목입니다.');
                	message = (required && required !== 'true') ? required : message;
                }
            }
            
            // 패턴 체크
            if (result && value && pattern) {
                func = __string__.namespaceToObject(pattern);
                if(pattern == 'menuurl'){
                    value = value.replace(/\s/gi, ""); 
                }
                
                
                if ($.isFunction(func)) {
                    result = func(value);
                    message = message || '형식에 맞지 않습니다.';
                } else {
                    switch (pattern) {
                    case 'number':
                        result = /^[0-9]+$/.test(value);
                        message = message || '숫자 형식에 맞지 않습니다.';
                        break;
                    case 'lat':
                        result = /^(\+|-)?(?:90(?:(?:\.0{1,6})?)|(?:[0-9]|[1-8][0-9])(?:(?:\.[0-9]{1,6})?))$/.test(value);
                        message = message || '위도 형식에 맞지 않습니다.';
                        break;
                    case 'lng':
                        result = /^(\+|-)?(?:180(?:(?:\.0{1,6})?)|(?:[0-9]|[1-9][0-9]|1[0-7][0-9])(?:(?:\.[0-9]{1,6})?))$/.test(value);
                        message = message || '경도 형식에 맞지 않습니다.';
                        break;
                    case 'url':
                        result = /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{2,256}\.[a-z]{2,4}\b([-a-zA-Z0-9@:%_\+.~#?&//=]*)/.test(value);
                        message = message || 'URL 형식에 맞지 않습니다.';
                        break;
                    case 'menuurl':
                        result = /^[a-zA-Z0-9/]*$/.test(value);
                        message = message || 'MENUURL 형식에 맞지 않습니다.';
                        break;    
                    default:
                        result = new RegExp(pattern).test(value);
                        message = message || '형식에 맞지 않습니다.';
                        break;
                    }
                }
            }
            
            // 실패 처리
            if (! result) {
            	if(message !== undefined){
            		alert(message);
            	}
            	$input.addClass('wran');
                $input.focus();
                
                /*if ($input.prop('readonly')) {
                	$input.addClass('wran');
                    $input.next(':input').focus();
                } else {
                	$input.addClass('wran');
                    $input.focus();
                }*/
            }
            //alert('validateInput ? ' + result);
            return result;
        },
        
        /**
         * 체크 값 검증
         * 
         * @function
         * @param {Element} input 폼 요소
         * @returns {Boolean} 검증 성공 여부
         */
        validateCheck: function(input) {
            var $input = $(document.getElementById(input) || input),
                required = $input.attr('data-valid-required'),
                message = $input.attr('data-valid-message'),
                result = true;
            
            // 필수 체크
            if (required && required !== 'false') {
                result = !! $('input[name="' + $input.attr('name') + '"]:checked').length;
                if (!result) {
                    //message = (required && required !== 'true') ? required : (message || '필수 항목입니다.');
                	message = (required && required !== 'true') ? required : message;
                }
            }
            
            // 실패 처리
            if (! result) {
            	if(message !== undefined){
            		alert(message);
            	}
            	$input.parents(".chk_wrap").addClass('wran');
                $input.focus();
            }
            
            return result;
        },
        
        /**
         * 폼 검증
         * 
         * @function
         * @param {Element} form 폼 객체
         * @returns {Boolean} 검증 성공 여부
         */
        validate: function(form) {
            var $form = $(document.getElementById(form) || document.forms[form] || form),
                result = true;
            
            if ($form.length) {
            	
            	$form.find(':input[data-valid-required],:input[data-valid-pattern]').each(function() {
            		var $input = $(document.getElementById(this) || this);
            		$input.removeClass('wran');
            		$input.parent('div').removeClass('wran');
                });
                $form.find(':input[data-valid-required],:input[data-valid-pattern]').each(function() {

                    if (this.type && (this.type.toLowerCase() === 'checkbox' || this.type.toLowerCase() === 'radio')) {
                        if (! __form__.validateCheck(this)) {
                            return result = false;
                        }
                    }else if (this.type && (this.type.toLowerCase() === 'select-one')) {
                    	
                        if (! __form__.validateSelect(this)) {
                            return result = false;
                        }
                    }else {
                        if (! __form__.validateInput(this)) {
                            return result = false;
                        }
                    }
                });
            }
            
            return result;
        },
        
        /**
         * 보안문자를 엔터티로 변환
         * 
         * @function
         * @param {Element} form 폼 객체
         * @returns {Boolean}
         */
        convertSecurity: function(form) {
            var $form = $(document.getElementById(form) || document.forms[form] || form),
                x;
            
            // CKEditor 처리
            if (window.CKEDITOR) {
                for (x in CKEDITOR.instances) {
                    CKEDITOR.instances[x].updateElement();
                    CKEDITOR.instances[x].destroy();
                }
            }
            
            $form.find(':input[type!="file"][type!="button"][type!="image"][type!="reset"][type!="submit"]:not(button)').each(function() {
                this.value = __string__.toEntitySecurityChars(this.value);
            });
            
            return true;
        },
        
        /**
         * 서브밋 준비
         * 
         * @function
         * @param {Element} form 폼 객체
         * @returns {Boolean} 준비 성공 여부
         */
        prepareSubmit: function(form) {
            __form__.trim(form);
            
            if (__form__.validate(form)) {
                return __form__.convertSecurity(form);
            }
            
            return false;
        },
        
        ajax: function(url, data, options) {
        	
        	$.ajax({
        		url: url,
                type: 'POST',
                dataType: 'text',
                data: data,
    	        success: function(data) {  
    	        	options.callback && options.callback(data);
    	        }
    	    });
        },
        
        /**
         * AJAX 서브밋
         * 
         * @function
         * @param {Element} form 폼 객체
         */
        ajaxUrlSubmit: function(url, data, options) {

            $.ajax({
                type : "POST",
                url : url,
                data : data,
                dataType: 'json',
                success: function(json) {
                	options.callback && options.callback(json);
                }
            });
        },
        /**
         * AJAX 서브밋
         * 
         * @function
         * @param {Element} form 폼 객체
         */
        ajaxSubmit: function(form, options) {
            var $form = $(document.getElementById(form) || document.forms[form] || form);
            
            var formData = $form.serialize();
            
            $.ajax({
                type : "POST",
                url : $form.attr('action'),
                cache : false,
                data : formData,
                dataType: 'json',
                success: function(json) {
                    if (json.isSuccess) {
                        options.callback && options.callback(this, json);
                        //alert("저장 되었습니다.");
                        //$(location).attr("href","/tag/selectTagsPaging.do");
                    } else {
                        alert(json.resultMsg);
                        options.error && options.error(this, json);
                    }
                }
            });

            //if (__form__.prepareSubmit($form)) {
             /*   $form.ajaxSubmit($.extend({
                    dataType: 'json',
                    success: function(json) {
                        if (json.isSuccess) {
                            options.callback && options.callback(this, json);
                        } else {
                            alert(json.resultMsg);
                        }
                    }
                }, options));*/
            //} else {
            //    options.errorCallback && options.errorCallback(this);
            //}
        },
        ajaxFormSubmit: function(form, options) {
            var $form = $(document.getElementById(form) || document.forms[form] || form);
            
            var formData = $form.serialize();

            $form.ajaxForm({
                dataType: 'json',
                success: function(json) {
                    if (json.isSuccess) {
                        options.callback && options.callback(this, json);
                    } else {
                        alert(json.resultMsg);
                        options.error && options.error(this, json);
                    }
                }
            }).submit();
        }
        
    };
    
    /*
     * ================================================================================
     * 문자열 관련 함수
     * ================================================================================
     */
    /**
     * 문자열 관련 함수
     * @namespace
     * @name string
     */
    var __string__ = {
        /**
         * 네임스페이스로 객체 탐색
         */
        namespaceToObject: function(namespace) {
            var ns = (namespace || '').split('.'),
                e, i;
            
            if (ns[0]) {
                e = window;
                
                for (i = 0; e && i < ns.length; i += 1) {
                    e = e[ns[i]];
                }
            }
            
            return e;
        },

        /**
         * 보안 문자 포함 여부
         * "(34) +(43) /(47) :(58) \(92)
         * 
         * @function
         * @param {String} theString 문자열
         * @return {Boolean} 보안 문자 포함 여부
         */
        hasSecurityChars: function(theString) {
            return !! (theString || '').match(/["+\/:\\]/);
        },
        
        /**
         * 보안 문자 미포함 여부
         * "(34) +(43) /(47) :(58) \(92)
         * 
         * @function
         * @param {String} theString 문자열
         * @return {Boolean} 보안 문자 포함 여부
         */
        hasNotSecurityChars: function(theString) {
            return ! __string__.hasSecurityChars(theString);
        },
        
        /**
         * 보안 문자 엔터티화
         * 
         * @function
         * @param {String} theString 문자열
         * @return {String} 인코딩 된 문자열
         */
        toEntitySecurityChars: function(theString) {
            var i = theString.length,
                aRet = [];
            
            if (__string__.hasSecurityChars(theString)) {
                while (i--) {
                    var iC = theString.charAt(i);
                    
                    if (__string__.hasSecurityChars(iC)) {
                        aRet[i] = '&#' + iC.charCodeAt(0) + ';';
                    } else {
                        aRet[i] = iC;
                    }
                }
                
                return aRet.join('');
            } else {
                return theString;
            }
        },
        
        /**
         * 문자열을 유니코드로 변환
         * 
         * @function
         * @param {String} theString 문자열
         * @return {String} 변환된 문자열
         */
        toUnicode : function(theString) {
            var unicodeString = '',
                i;
            
            for (i = 0; i < theString.length; i += 1) {
                var theUnicode = theString.charCodeAt(i).toString(16).toUpperCase();
                
                while (theUnicode.length < 4) {
                    theUnicode = '0' + theUnicode;
                }
                
                unicodeString += '\\u' + theUnicode;
            }
            
            return unicodeString;
        }
    };
    
    /*
     * ================================================================================
     * 파일 관련 함수
     * ================================================================================
     */
    /**
     * 파일 관련 함수
     * @namespace
     * @name file
     */
    var __file__ = {
        /**
         * 업로드 팝업
         * 
         * [트리거 엘리먼트 속성]
         * - [data-upload_trigger=false] 이벤트 자동 바인드 여부
         * - [data-upload_callback] 업로드 완료 후 콜백
         * - data-selector_file 업로드 파일 경로 데이터를 설정하기 위한 엘리먼트 셀렉터
         * - [data-selector_resize] 리사이즈 파일 경로 데이터를 설정하기 위한 엘리먼트 셀렉터
         * - [data-selector_level] 값을 설정하기 위한 엘리먼트 탐색 시 기준이 될 부모 레벨(트리거 엘리먼트로 부터)
         * - [data-limit_size] 사이즈 제한(Byte)
         * - [data-limit_type=GENERAL] 유형 제한 [[,] DOCUMENT | ARCHIVE | IMAGE | MEDIA | GENERAL] 
         * 
         * @function
         * @param {Element} uploadTrigger 업로드 트리거 엘리먼트
         */
        uploadPopup: function(uploadTrigger) {
            var $trigger = $(uploadTrigger),
                param = {
                    /*limitSize: $trigger.attr('data-limit_size'),*/
                    limitType: $trigger.attr('data-limit_type') || 'GENERAL'/*,
                    isResize: !! $trigger.attr('data-selector_resize')*/
                };
            
            window._uploadTrigger = null;
            window._uploadCallback = null;
            
            if ($trigger[0] && $trigger.attr('data-selector_file')) {
                window._uploadTrigger = uploadTrigger;
                window._uploadCallback = __file__.uploadCallback;
                
                window.open('/file/uploadForm.do?' + $.param(param), 'win_uploadPopup', 'width=500,height=360,resizable=yes');
                //window.open('/file/uploadForm.do', 'win_uploadPopup', 'width=500,height=360,resizable=yes');
            }
        },
        
        /**
         * 업로드 콜백
         * 
         * @function
         * @param {Object} data 업로드 데이터
         */
        uploadCallback: function(data) {
            
            if (window._uploadTrigger && window._uploadCallback && data) {
                var $trigger = $(window._uploadTrigger),
                    $parent = $trigger.parent(),
                    callback = window[$trigger.attr('data-upload_callback')],
                    level = Number($trigger.attr('data-selector_level')) || 1;
                
                while (--level > 0) {
                    $parent = $parent.parent();
                }
                
                $parent.find($trigger.attr('data-selector_file')).val(data.fullPath);
                
                /*if (data.resize) {
                    $parent.find($trigger.attr('data-selector_resize')).val(data.resize.fullPath);
                }*/
                
                if (callback) {
                    callback($trigger[0], data);
                }
            }
            
            window._uploadTrigger = null;
            window._uploadCallback = null;
        }
    };

    /*
     * ================================================================================
     * SNS 관련 함수
     * ================================================================================
     */
    /**
     * SNS 관련 함수
     * @namespace
     * @name sns
     */
    var __sns__ = {
        /**
         * 기본 옵션 반환
         * 
         * @private
         * @function
         * @param {String} [options.url=og:url] 공유 URL
         * @param {String} [options.title=og:title] 공유 제목
         * @param {String} [options.desc=og:description] 공유 내용
         * @param {String} [options.image=og:image] 공유 이미지
         * @returns {Object} 옵션 객체
         */
        _getDefaultOptions: function(options) {
            return $.extend({
                url: $('meta[property="og:url"]').attr('content'),
                title: $('meta[property="og:title"]').attr('content'),
                desc: $('meta[property="og:description"]').attr('content'),
                image: $('meta[property="og:image"]').attr('content')
            }, options);
        },

        /**
         * 로그 작성
         * 
         * @private
         * @function
         * @param {String} sns_type_cd SNS 유형 코드
         * @param {String} options.lang_type_cd 언어 코드
         * @param {String} options.view_sn 뷰 일련번호
         * @param {Function} [callback] 콜백 함수
         */
        _writeLog: function(sns_type_cd, options, callback) {
            if (sns_type_cd && options && options.lang_type_cd && options.view_sn) {
                $.ajax({
                    url: '/' + options.lang_type_cd + '/view/saveShareLogAjax.do',
                    data: {
                        view_sn: options.view_sn,
                        sns_type_cd: sns_type_cd
                    },
                    dataType: 'json',
                    success: function(json) {
                        callback && callback(json);
                    }
                });
            } else {
                callback && callback(json);
            }
        },
        
        /**
         * 공유 실행
         * 
         * @private
         * @function
         * @param {String} providerURL 프로바이더 URL
         * @param {Event} [jQueryEvent] jQuery 이벤트 객체
         */
        _procShare: function(providerURL, jQueryEvent) {
            var isA = jQueryEvent && jQueryEvent.target && (jQueryEvent.target.tagName||'').toLowerCase() === 'a';

            if (! window.isMobile) {
                window.open(providerURL, 'winShare', 'width=600,height=350');

                if (isA) {
                    jQueryEvent.preventDefault();
                }
            } else {
                if (isA) {
                    jQueryEvent.target.href = url;
                    jQueryEvent.target.target = '_blank';
                }
            }
        },

        /**
         * SNS 공유
         * 
         * @function
         * @param {String} sns_type_cd SNS 유형 코드
         * @param {String} [options] 옵션 객체
         * @param {Event} [jQueryEvent] jQuery 이벤트 객체
         */
        share: function(sns_type_cd, options, jQueryEvent) {
            switch (sns_type_cd) {
            case '00001':
                __sns__.shareFacebook(options, jQueryEvent);
                break;
            case '00002':
                __sns__.shareTwitter(options, jQueryEvent);
                break;
            case '00003':
                __sns__.shareGoogle(options, jQueryEvent);
                break;
            case '00004':
                __sns__.sharePinterest(options, jQueryEvent);
                break;
            case '00005':
                __sns__.shareKakaoStory(options, jQueryEvent);
                break;
            default:
                break;
            }
        },

        /**
         * Facebook 공유
         * 
         * @function
         * @param {Object} [options] 옵션 객체
         * @param {Event} [jQueryEvent] jQuery 이벤트 객체
         */
        shareFacebook: function(options, jQueryEvent) {
            var opts = __sns__._getDefaultOptions(options),
                url = [];

            url.push('https://www.facebook.com/sharer/sharer.php');
            url.push('?u=' + encodeURIComponent(opts.url));

            __sns__._procShare(url.join(''), jQueryEvent);
            __sns__._writeLog('00001', opts);
        },

        /**
         * Twitter 공유
         * 
         * @function
         * @param {Object} [options] 옵션 객체
         * @param {Event} [jQueryEvent] jQuery 이벤트 객체
         */
        shareTwitter: function(options, jQueryEvent) {
            var opts = __sns__._getDefaultOptions(options),
                url = [];

            url.push('https://twitter.com/intent/tweet');
            url.push('?url=' + encodeURIComponent(opts.url));
            url.push('&text=' + encodeURIComponent(opts.desc));

            __sns__._procShare(url.join(''), jQueryEvent);
            __sns__._writeLog('00002', opts);
        },

        /**
         * Google+ 공유
         * 
         * @function
         * @param {Object} [options] 옵션 객체
         * @param {Event} [jQueryEvent] jQuery 이벤트 객체
         */
        shareGoogle: function(options, jQueryEvent) {
            var opts = __sns__._getDefaultOptions(options),
                url = [];

            url.push('https://plus.google.com/share');
            url.push('?url=' + encodeURIComponent(opts.url));

            __sns__._procShare(url.join(''), jQueryEvent);
            __sns__._writeLog('00003', opts);
        },

        /**
         * Pinterest 공유
         * 
         * @function
         * @param {Object} [options] 옵션 객체
         * @param {Event} [jQueryEvent] jQuery 이벤트 객체
         */
        sharePinterest: function(options, jQueryEvent) {
            var opts = __sns__._getDefaultOptions(options),
                url = [];

            url.push('https://www.pinterest.com/pin/create/button/');
            url.push('?url=' + encodeURIComponent(opts.url));
            url.push('&media=' + encodeURIComponent(opts.image));
            url.push('&description=' + encodeURIComponent(opts.desc));

            __sns__._procShare(url.join(''), jQueryEvent);
            __sns__._writeLog('00004', opts);
        },

        /**
         * KakaoStory 공유
         * 
         * @function
         * @param {Object} [options] 옵션 객체
         * @param {Event} [jQueryEvent] jQuery 이벤트 객체
         */
        shareKakaoStory: function(options, jQueryEvent) {
            var opts = __sns__._getDefaultOptions(options);

            if (window.isMobileDevice && window.kakao && window.kakao.link) {
                kakao.link('story').send({
                    apiver: '1.0',
                    post: opts.url,
                    appid: 'dev-admin.vinylc.com',
                    appver: '1.0',
                    appname: '바이널씨',
                    urlinfo: JSON.stringify({
                        title: opts.title,
                        desc: opts.desc,
                        imageurl: [ opts.image ]
                    })
                });
                __sns__._writeLog('00005', opts);
            } else {
                jQueryEvent && jQueryEvent.preventDefault && jQueryEvent.preventDefault();
            }
            
        }
    };
    
    /*
     * ================================================================================
     * jsTree(v3.0.0) 설정
     * ================================================================================
     */
    if ($.jstree) {
        (function() {
            var _refresh = $.jstree.core.prototype.refresh;
            
            // types 초기화 버그 수정
            $.jstree.core.prototype.refresh = function() {
                _refresh.apply(this, arguments);
                this._model.data['#'].type = '#';
            };
        })();
    }
    
    /*
     * ================================================================================
     * 전역 이벤트 설정
     * ================================================================================
     */
    /**
     * AJAX 에러 이벤트
     * 
     * @event
     */
    $(document).ajaxError(function(event, jqXHR, ajaxSettings, thrownError) {
        if (jqXHR.status === 401 || jqXHR.status === 403) {
            location.href = '/';
        } else {
        	var lang = location.pathname.split[1];
        	vcui.ui.ajaxModal("/" + lang +  "/alertModal");
            //alert('예외가 발생했습니다. 관리자에게 문의하세요.');
            //location.href = '/';
        }
    });

    /**
     * 업로드 트리거 클릭 이벤트
     * 
     * @event
     */
    $(document).on('click', '[data-upload_trigger]', function(event) {
        __file__.uploadPopup(this);
    });
    
    /**
     * 팝업 트리거 클릭 이벤트
     * <a> 태그에만 유효
     * 
     * @event
     */
    $(document).on('click', 'a[data-popup_trigger]', function(event) {
        var $this = $(this),
            url = $this.attr('href'),
            name = $this.attr('target'),
            width = $this.attr('data-popup_width'),
            height = $this.attr('data-popup_height');
        
        if (window.isMobileDevice) {
            return;
        } else {
            window.open(url, name, 'width='+width+',height='+height);
            event.preventDefault();
        }
    });
    
    /**
     * 공유 트리거 클릭 이벤트
     * <a> 태그에만 유효 
     * 
     * @event
     */
    $(document).on('click', 'a[data-share-trigger]', function(event) {
        var $this = $(this),
            sns_type_cd = $this.data('share-type'),
            options = $this.data('share-options');

        __sns__.share(sns_type_cd, options, event);
    });
    
    /**
     * 검색 트리거 서브밋 이벤트
     * <form> 태그에만 유효
     * 
     * @event
     */
    $(function() {
        $('form[data-search-trigger]').submit(function(event) {
            if (!dui.form.validate(this)) {
                event.preventDefault();
                return false;
            }
        });
    });
    
    /*
     * ================================================================================
     * 전역 네임스페이스 설정
     * ================================================================================
     */
    /**
     * 전역 네임스페이스
     * 
     * @namespace
     * @name dui
     */
    window.dui = {
        form: __form__,
        string: __string__,
        file: __file__,
        sns: __sns__
    };
    
})(window, jQuery);