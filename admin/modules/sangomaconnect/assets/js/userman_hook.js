(function ($, window, document, undefined) {

  $inviteButton = $('#sangomaconnect-invite-user'),
  $dynamicModal = $('#dynamic-modal'),
  $advancedNetwork = $('.advanced-network'),
  $advancedNetworkForm = $('#advanced-network-form'),
  $advancedNetworkEnableBtn = $('#sangomaconnect-adv-network1'),
  $sangomaconnectEnableBtn = $('#sangomaconnect1'),
  $sangomaconnectDisableBtn = $('#sangomaconnect2')
  $scdWebRTCEnableBtn = $('#sangomaconnect_enable_webrtc1');
  $scdWebRTCDisableBtn = $('#sangomaconnect_enable_webrtc2');
  $advancedNetworkDisableBtn = $('#sangomaconnect-adv-network2');
  $inviteButton.on('click', function () {
    if ($('#sangomaconnect_errors').val() !== '') {
      let $this = $(this),
        $icon = $(".fa-envelope-o", $this),
        id = $this.attr('data-id');
      $icon.addClass("animate");
      $this.attr('disabled', true);
      $.ajax({
        url: "ajax.php",
        type: "POST",
        data: { command: "generateTmpPwd", module: "sangomaconnect", user: id },
        success: (result) => {
          $icon.removeClass("animate");
          $this.attr('disabled', false);
          if (result.status) {
            $(".dynamic", $dynamicModal).hide();
            $(".modal-body.server-success p", $dynamicModal).html("Invitation has been sent to the user");
            $(".server-success", $dynamicModal).show();
            $dynamicModal.modal("show");
          } else {
            $(".dynamic", $dynamicModal).hide();
            $(".modal-body.server-error p", $dynamicModal).html(result.message);
            $(".server-error", $dynamicModal).show();
            $dynamicModal.modal("show");
          }
        },
        error: (error) => {
          $icon.removeClass("animate");
          $(".dynamic", $dynamicModal).hide();
          $(".modal-body.server-error p", $dynamicModal).html("Server Error");
          $(".server-error", $dynamicModal).show();
          $dynamicModal.modal("show");
          console.error(error)
        }

      })
    }
  })
  if($sangomaconnectEnableBtn.prop("checked")) {
    $advancedNetwork.show();
  } else {
    $scdWebRTCEnableBtn.prop('disabled', true);
    $scdWebRTCDisableBtn.prop('disabled', true);
  }
  $advancedNetworkEnableBtn.on('click', function () {
    $advancedNetworkForm.show();
  })

  $advancedNetworkDisableBtn.on('click', function () {
    $advancedNetworkForm.hide();
  })
  $sangomaconnectEnableBtn.on('click', function () {
    $advancedNetwork.show();
    if($("#desktop_error_found").val() != '1') {
      $scdWebRTCEnableBtn.prop('disabled', false);
      $scdWebRTCDisableBtn.prop('disabled', false);
    }
  })
  $sangomaconnectDisableBtn.on('click', function () {
    if ($scdWebRTCEnableBtn.prop('checked') && $("#desktop_error_found").val() != '1') {
      if (confirm(_("Disabling Sangoma Connect Mobile will disable Sangoma Phone desktop clients as well. Do you want to continue?"))) {
        $advancedNetwork.hide();
        $scdWebRTCEnableBtn.prop('disabled', true);
        $scdWebRTCDisableBtn.prop('disabled', true);
      } else {
        $sangomaconnectEnableBtn.prop("checked", true);
        $scdWebRTCEnableBtn.prop('disabled', false);
        $scdWebRTCDisableBtn.prop('disabled', false);
      }
    } else {
      $advancedNetwork.hide();
      $scdWebRTCEnableBtn.prop('disabled', true);
      $scdWebRTCDisableBtn.prop('disabled', true);
    }
  })
})(jQuery, window, document);

function getLastIndex() {
  let lastId = $("#queue_permissions tr[id^='queue_permission_']:last-child").attr("id");
	let index = 0;
	if (lastId) {
		index = lastId.replace('queue_permission_', '');
	}
  return index;
}

function getNextIndex() {
  let lastId = $("#queue_permissions tr[id^='queue_permission_']:last-child").attr("id");
	let index = 0;
	if (lastId) {
		index = lastId.replace('queue_permission_', '');
    index++;
	}
  return index;
}

function addPermission(callControl) {
	if ($(".queue-select").length >= $("#queue_length").val()) {
		fpbxToast(_("No more Queues available!"),_("Warning"),'warning');
		return false;
	}
  let index = getNextIndex();

	let row = '<tr id="queue_permission_' + index + '">';
	row += '	<td class="delete-entry"><a class="clickable" onclick="deletePermission(' + index + ', 0, 0)"><i class="fa fa-ban fa-fw"></i></a></td>';
	row += '	<td>';
	row += '		<select class="queue-select form-control" id="queue_id_' + index + '" name="queue_id_' + index + '">';
	row += '		</select>';
	row += '	</td>';
	row += '	<td>';
	row += '		<div class="col-md-9 radioset">';
	row += '			<input type="radio" id="queue_permission_' + index + '1" name="queue_permission_' + index + '" value="MY_STATUS" checked>';
	row += '			<label for="queue_permission_' + index + '1">My Status</label>';
	row += '			<input type="radio" id="queue_permission_' + index + '3" name="queue_permission_' + index + '" value="DETAILED_VIEW">';
	row += '			<label for="queue_permission_' + index + '3">Detailed View</label>';
  if(callControl == 1){
    row += '            <input type="radio" id="queue_permission_' + index + '4" name="queue_permission_' + index + '" value="QUEUE_CALL_CONTROL">';
    row += '            <label for="queue_permission_' + index + '4">Queue Call Control</label>';
  }
	row += '		</div>';
	row += '	</td>';
	row += '</tr>';

	$("#queue_permissions").append(row);
	$("#queue_id_" + index).append($("#queue_select_sample").html());
	$("#last_queue_index").val(index);
	updateQueueList();
}

function deletePermission(index, queueId, userId) {
	if (queueId != 0) {
		$.post(
			'ajax.php',
			{
				command: 'deleteQueuePermissions',
				module: 'sangomaconnect',
				queueId: queueId,
				userId: userId
			},
			function (data) {
				if (data.status) {
					$("#queue_permission_" + index).remove();
				}
        fpbxToast(data.message, '', data.type);
				updateQueueList();
        $("#last_queue_index").val(getLastIndex());
			}
		)
	} else {
		$("#queue_permission_" + index).remove();
		updateQueueList();
    $("#last_queue_index").val(getLastIndex());
	}
}

function updateQueueList() {
	$("#queue_permissions .queue-select").each( function() {
		let elementId = $(this).attr('id');
		let selectedValue = $('#' + elementId).val();
		$('#' + elementId + ' option').prop('disabled', false);
		$('#' + elementId + ' option').css('background', 'none');
		$('#' + elementId + ' option').css('color', 'unset');
		$("#queue_permissions .queue-select").each( function() {
			let selectId = $(this).attr('id');
			let queueId = $('#' + selectId).val();
			if (selectedValue != queueId && queueId != '') {
				$('#' + elementId + ' option[value="' + queueId + '"]').prop('disabled', true);
				$('#' + elementId + ' option[value="' + queueId + '"]').css('background', '#bbc9c2');
				$('#' + elementId + ' option[value="' + queueId + '"]').css('color', '#949494');
			}
		});
	});
}

$(document).on('change', '.queue-select', function() {
	updateQueueList();
});